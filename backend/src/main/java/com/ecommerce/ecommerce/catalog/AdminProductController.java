package com.ecommerce.ecommerce.catalog;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.ecommerce.ecommerce.catalog.dto.ImageUploadResponse;
import com.ecommerce.ecommerce.catalog.dto.ProductCreateRequest;
import com.ecommerce.ecommerce.catalog.dto.ProductResponse;
import com.ecommerce.ecommerce.catalog.dto.ProductUpdateRequest;
import com.ecommerce.ecommerce.catalog.dto.VariantRequest;
import com.ecommerce.ecommerce.catalog.dto.VariantResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
public class AdminProductController {

	private final ProductService productService;
	private final UploadService uploadService;

	public AdminProductController(ProductService productService, UploadService uploadService) {
		this.productService = productService;
		this.uploadService = uploadService;
	}

	@GetMapping("/products")
	public List<ProductResponse> list() {
		return productService.listAdmin();
	}

	@PostMapping(value = "/products", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductCreateRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(request));
	}

	/**
	 * Create a product and optionally upload its image into public/uploads.
	 * Multipart parts: "product" (JSON) and optional "image" (file).
	 */
	@PostMapping(value = "/products", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<ProductResponse> createWithImage(
			@RequestPart("product") @Valid ProductCreateRequest request,
			@RequestPart(value = "image", required = false) MultipartFile image) {
		ProductCreateRequest payload = request;
		if (image != null && !image.isEmpty()) {
			ImageUploadResponse uploaded = uploadService.store(image);
			payload = new ProductCreateRequest(
					request.name(),
					request.description(),
					uploaded.imageUrl(),
					request.categoryId(),
					request.active(),
					request.variants());
		}
		return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(payload));
	}

	@PutMapping("/products/{id}")
	public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductUpdateRequest request) {
		return productService.update(id, request);
	}

	@PatchMapping("/products/{id}/active")
	public ProductResponse toggleActive(@PathVariable Long id) {
		return productService.toggleActive(id);
	}

	@PostMapping("/products/{id}/variants")
	public ResponseEntity<VariantResponse> addVariant(@PathVariable Long id, @Valid @RequestBody VariantRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(productService.addVariant(id, request));
	}

	@PutMapping("/variants/{id}")
	public VariantResponse updateVariant(@PathVariable Long id, @Valid @RequestBody VariantRequest request) {
		return productService.updateVariant(id, request);
	}

	@DeleteMapping("/variants/{id}")
	public ResponseEntity<Void> deleteVariant(@PathVariable Long id) {
		productService.deleteVariant(id);
		return ResponseEntity.noContent().build();
	}
}
