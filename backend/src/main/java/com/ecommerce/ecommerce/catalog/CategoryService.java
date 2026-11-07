package com.ecommerce.ecommerce.catalog;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.catalog.dto.CategoryRequest;
import com.ecommerce.ecommerce.catalog.dto.CategoryResponse;
import com.ecommerce.ecommerce.exception.ConflictException;
import com.ecommerce.ecommerce.exception.NotFoundException;

@Service
public class CategoryService {

	private final CategoryRepository categoryRepository;
	private final ProductRepository productRepository;

	public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
		this.categoryRepository = categoryRepository;
		this.productRepository = productRepository;
	}

	@Transactional(readOnly = true)
	public List<CategoryResponse> list() {
		return categoryRepository.findAllByOrderByNameAsc().stream()
				.map(this::toResponse)
				.toList();
	}

	@Transactional
	public CategoryResponse create(CategoryRequest request) {
		String name = request.name().trim();
		if (categoryRepository.findByNameIgnoreCase(name).isPresent()) {
			throw new ConflictException("Category name already exists");
		}
		Category category = new Category(name, blankToNull(request.description()));
		category.setImageUrl(blankToNull(request.imageUrl()));
		category = categoryRepository.save(category);
		return toResponse(category);
	}

	@Transactional
	public CategoryResponse update(Long id, CategoryRequest request) {
		Category category = categoryRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Category not found"));
		String name = request.name().trim();
		categoryRepository.findByNameIgnoreCase(name)
				.filter(existing -> !existing.getId().equals(id))
				.ifPresent(existing -> {
					throw new ConflictException("Category name already exists");
				});
		category.setName(name);
		category.setDescription(blankToNull(request.description()));
		category.setImageUrl(blankToNull(request.imageUrl()));
		return toResponse(category);
	}

	@Transactional
	public void delete(Long id) {
		Category category = categoryRepository.findById(id)
				.orElseThrow(() -> new NotFoundException("Category not found"));
		if (productRepository.countByCategory_Id(id) > 0) {
			throw new ConflictException("Move or delete this category's products before deleting it");
		}
		categoryRepository.delete(category);
	}

	private CategoryResponse toResponse(Category category) {
		return new CategoryResponse(
				category.getId(),
				category.getName(),
				category.getDescription(),
				category.getImageUrl());
	}

	private String blankToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}
}
