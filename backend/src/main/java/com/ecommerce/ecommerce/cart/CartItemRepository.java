package com.ecommerce.ecommerce.cart;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

	@Query("""
			select distinct c from CartItem c
			join fetch c.variant v
			join fetch v.product p
			join fetch p.category
			where c.user.id = :userId
			order by c.id
			""")
	List<CartItem> findByUserIdWithDetails(@Param("userId") Long userId);

	Optional<CartItem> findByUserIdAndVariantId(Long userId, Long variantId);

	Optional<CartItem> findByIdAndUserId(Long id, Long userId);

	int countByUserId(Long userId);
}
