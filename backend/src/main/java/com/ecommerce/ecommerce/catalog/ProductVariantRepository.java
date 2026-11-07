package com.ecommerce.ecommerce.catalog;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

	@Query("""
			select v from ProductVariant v
			join fetch v.product p
			join fetch p.category
			where v.id = :id
			""")
	Optional<ProductVariant> findWithProductById(@Param("id") Long id);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("""
			select v from ProductVariant v
			join fetch v.product p
			join fetch p.category
			where v.id = :id
			""")
	Optional<ProductVariant> findWithProductByIdForUpdate(@Param("id") Long id);
}
