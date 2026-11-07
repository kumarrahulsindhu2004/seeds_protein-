package com.ecommerce.ecommerce.catalog;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ProductRepository extends JpaRepository<Product, Long> {

	@Query("""
			select distinct p from Product p
			join fetch p.category
			left join fetch p.variants
			where p.active = true
			""")
	List<Product> findActiveWithDetails();

	@Query("""
			select distinct p from Product p
			join fetch p.category
			left join fetch p.variants
			""")
	List<Product> findAllWithDetails();

	@Query("""
			select p from Product p
			join fetch p.category
			left join fetch p.variants
			where p.id = :id
			""")
	Optional<Product> findWithDetailsById(Long id);

	long countByCategory_Id(Long categoryId);
}
