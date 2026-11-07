package com.ecommerce.ecommerce.catalog;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.catalog.dto.ProductCreateRequest;
import com.ecommerce.ecommerce.catalog.dto.ProductResponse;
import com.ecommerce.ecommerce.catalog.dto.ProductUpdateRequest;
import com.ecommerce.ecommerce.catalog.dto.VariantRequest;
import com.ecommerce.ecommerce.catalog.dto.VariantResponse;
import com.ecommerce.ecommerce.exception.BadRequestException;
import com.ecommerce.ecommerce.exception.NotFoundException;

@Service
public class ProductService {

	private final ProductRepository productRepository;
	private final ProductVariantRepository variantRepository;
	private final CategoryRepository categoryRepository;

	public ProductService(
			ProductRepository productRepository,
			ProductVariantRepository variantRepository,
			CategoryRepository categoryRepository) {
		this.productRepository = productRepository;
		this.variantRepository = variantRepository;
		this.categoryRepository = categoryRepository;
	}

	@Transactional(readOnly = true)
	public List<ProductResponse> listPublic(Long categoryId, String search, String sort) {
		String needle = normalizeSearch(search);
		List<Product> products = productRepository.findActiveWithDetails().stream()
				.filter(product -> categoryId == null || product.getCategory().getId().equals(categoryId))
				.filter(product -> needle == null || product.getName().toLowerCase(Locale.ROOT).contains(needle))
				.toList();
		return sort(products, sort).stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public ProductResponse getPublic(Long id) {
		Product product = productRepository.findWithDetailsById(id)
				.orElseThrow(() -> new NotFoundException("Product not found"));
		if (!product.isActive()) {
			throw new NotFoundException("Product not found");
		}
		return toResponse(product);
	}

	@Transactional(readOnly = true)
	public List<ProductResponse> listAdmin() {
		return productRepository.findAllWithDetails().stream()
				.sorted(Comparator.comparing(Product::getId))
				.map(this::toResponse)
				.toList();
	}

	@Transactional
	public ProductResponse create(ProductCreateRequest request) {
		Product product = new Product();
		applyProduct(product, request.name(), request.description(), request.imageUrl(), request.categoryId(), request.active(), true);
		for (VariantRequest variantRequest : request.variants()) {
			product.addVariant(newVariant(variantRequest));
		}
		return toResponse(productRepository.saveAndFlush(product));
	}

	@Transactional
	public ProductResponse update(Long id, ProductUpdateRequest request) {
		Product product = productRepository.findWithDetailsById(id)
				.orElseThrow(() -> new NotFoundException("Product not found"));
		applyProduct(product, request.name(), request.description(), request.imageUrl(), request.categoryId(), request.active(), false);
		if (request.variants() != null) {
			syncVariants(product, request.variants());
		}
		productRepository.saveAndFlush(product);
		return toResponse(product);
	}

	@Transactional
	public ProductResponse toggleActive(Long id) {
		Product product = productRepository.findWithDetailsById(id)
				.orElseThrow(() -> new NotFoundException("Product not found"));
		product.setActive(!product.isActive());
		return toResponse(product);
	}

	@Transactional
	public VariantResponse addVariant(Long productId, VariantRequest request) {
		Product product = productRepository.findById(productId)
				.orElseThrow(() -> new NotFoundException("Product not found"));
		ProductVariant variant = newVariant(request);
		variant.setProduct(product);
		return toVariantResponse(variantRepository.saveAndFlush(variant));
	}

	@Transactional
	public VariantResponse updateVariant(Long id, VariantRequest request) {
		ProductVariant variant = variantRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Variant not found"));
		applyVariant(variant, request);
		return toVariantResponse(variant);
	}

	@Transactional
	public void deleteVariant(Long id) {
		ProductVariant variant = variantRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Variant not found"));
		variant.getProduct().removeVariant(variant);
	}

	private void applyProduct(
			Product product,
			String name,
			String description,
			String imageUrl,
			Long categoryId,
			Boolean active,
			boolean creating) {
		Category category = categoryRepository.findById(categoryId)
				.orElseThrow(() -> new NotFoundException("Category not found"));
		product.setName(name.trim());
		product.setDescription(blankToNull(description));
		product.setImageUrl(blankToNull(imageUrl));
		product.setCategory(category);
		if (active != null) {
			product.setActive(active);
		}
		else if (creating) {
			product.setActive(true);
		}
	}

	private void syncVariants(Product product, List<VariantRequest> requests) {
		if (requests.isEmpty()) {
			throw new BadRequestException("variants: must not be empty");
		}
		Map<Long, ProductVariant> existing = product.getVariants().stream()
				.filter(variant -> variant.getId() != null)
				.collect(Collectors.toMap(ProductVariant::getId, Function.identity()));
		Set<Long> retained = new HashSet<>();
		for (VariantRequest request : requests) {
			if (request.id() == null) {
				product.addVariant(newVariant(request));
				continue;
			}
			ProductVariant variant = existing.get(request.id());
			if (variant == null) {
				throw new NotFoundException("Variant not found");
			}
			applyVariant(variant, request);
			retained.add(variant.getId());
		}
		List<ProductVariant> removed = product.getVariants().stream()
				.filter(variant -> variant.getId() != null && !retained.contains(variant.getId()))
				.toList();
		removed.forEach(product::removeVariant);
	}

	private ProductVariant newVariant(VariantRequest request) {
		ProductVariant variant = new ProductVariant();
		applyVariant(variant, request);
		return variant;
	}

	private void applyVariant(ProductVariant variant, VariantRequest request) {
		variant.setWeightLabel(request.weightLabel().trim());
		variant.setPrice(request.price().setScale(2, RoundingMode.HALF_UP));
		variant.setStock(request.stock());
	}

	private List<Product> sort(List<Product> products, String sort) {
		String normalized = sort == null || sort.isBlank() ? "name_asc" : sort;
		Comparator<Product> comparator = switch (normalized) {
			case "name_asc" -> Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER);
			case "name_desc" -> Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER).reversed();
			case "price_asc" -> Comparator.comparing(this::lowestPrice, Comparator.nullsLast(Comparator.naturalOrder()));
			case "price_desc" -> Comparator.comparing(this::lowestPrice, Comparator.nullsLast(Comparator.reverseOrder()));
			default -> throw new BadRequestException("sort: must be price_asc, price_desc, name_asc, or name_desc");
		};
		return products.stream().sorted(comparator).toList();
	}

	private BigDecimal lowestPrice(Product product) {
		return product.getVariants().stream()
				.map(ProductVariant::getPrice)
				.min(Comparator.naturalOrder())
				.orElse(null);
	}

	private ProductResponse toResponse(Product product) {
		List<VariantResponse> variants = product.getVariants().stream()
				.sorted(Comparator.comparing(ProductVariant::getId, Comparator.nullsLast(Long::compareTo)))
				.map(this::toVariantResponse)
				.toList();
		return new ProductResponse(
				product.getId(),
				product.getName(),
				product.getDescription(),
				product.getImageUrl(),
				product.isActive(),
				product.getCategory().getId(),
				product.getCategory().getName(),
				variants);
	}

	private VariantResponse toVariantResponse(ProductVariant variant) {
		return new VariantResponse(
				variant.getId(),
				variant.getWeightLabel(),
				variant.getPrice(),
				variant.getStock(),
				variant.getStock() > 0);
	}

	private String normalizeSearch(String search) {
		if (search == null || search.isBlank()) {
			return null;
		}
		return search.trim().toLowerCase(Locale.ROOT);
	}

	private String blankToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}
}
