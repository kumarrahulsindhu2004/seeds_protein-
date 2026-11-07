package com.ecommerce.ecommerce.config;

import java.math.BigDecimal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.catalog.Category;
import com.ecommerce.ecommerce.catalog.CategoryRepository;
import com.ecommerce.ecommerce.catalog.Product;
import com.ecommerce.ecommerce.catalog.ProductRepository;
import com.ecommerce.ecommerce.catalog.ProductVariant;

/**
 * Placeholder catalog. Edit the products below when the client supplies the real list.
 * Runs only when the categories table is empty.
 */
@Component
public class CatalogSeeder implements CommandLineRunner {

	private final CategoryRepository categoryRepository;
	private final ProductRepository productRepository;

	public CatalogSeeder(CategoryRepository categoryRepository, ProductRepository productRepository) {
		this.categoryRepository = categoryRepository;
		this.productRepository = productRepository;
	}

	@Override
	@Transactional
	public void run(String... args) {
		if (categoryRepository.count() > 0) {
			return;
		}
		Category seeds = categoryRepository.save(new Category("Seeds", "Whole seeds packed for the pantry"));
		Category bars = categoryRepository.save(new Category("Protein Bars", "Protein bars in pantry sizes"));

		save(seeds, "Chia Seeds", "Plain chia seeds",
				variant("250g", "180.00", 40),
				variant("500g", "320.00", 25),
				variant("1kg", "590.00", 12));
		save(seeds, "Flax Seeds", "Brown flax seeds",
				variant("250g", "150.00", 30),
				variant("500g", "270.00", 18));
		save(seeds, "Pumpkin Seeds", "Raw pumpkin seeds",
				variant("250g", "220.00", 22),
				variant("500g", "400.00", 14),
				variant("1kg", "760.00", 8));
		save(seeds, "Sunflower Seeds", "Hulled sunflower seeds",
				variant("250g", "140.00", 35),
				variant("500g", "250.00", 16));
		save(seeds, "Hemp Seeds", "Shelled hemp seeds",
				variant("250g", "260.00", 20),
				variant("500g", "480.00", 11),
				variant("1kg", "900.00", 6));

		save(bars, "Peanut Protein Bar", "Peanut protein bar",
				variant("250g", "199.00", 50),
				variant("500g", "349.00", 28));
		save(bars, "Cocoa Protein Bar", "Cocoa protein bar",
				variant("250g", "210.00", 44),
				variant("500g", "369.00", 21),
				variant("1kg", "699.00", 9));
		save(bars, "Almond Protein Bar", "Almond protein bar",
				variant("250g", "230.00", 33),
				variant("500g", "399.00", 17));
		save(bars, "Berry Protein Bar", "Mixed berry protein bar",
				variant("250g", "220.00", 27),
				variant("500g", "389.00", 13));
		save(bars, "Oats Protein Bar", "Oats protein bar",
				variant("250g", "180.00", 41),
				variant("500g", "320.00", 19),
				variant("1kg", "600.00", 7));
	}

	private void save(Category category, String name, String description, ProductVariant... variants) {
		Product product = new Product(name, description, category);
		for (ProductVariant variant : variants) {
			product.addVariant(variant);
		}
		productRepository.save(product);
	}

	private ProductVariant variant(String weightLabel, String price, int stock) {
		return new ProductVariant(weightLabel, new BigDecimal(price), stock);
	}
}
