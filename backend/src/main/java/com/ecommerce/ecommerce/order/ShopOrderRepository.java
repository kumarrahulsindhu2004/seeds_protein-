package com.ecommerce.ecommerce.order;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ShopOrderRepository extends JpaRepository<ShopOrder, Long> {

	List<ShopOrder> findByUserIdOrderByCreatedAtDesc(Long userId);

	@Query("""
			select distinct o from ShopOrder o
			left join fetch o.items
			where o.id = :id and o.user.id = :userId
			""")
	Optional<ShopOrder> findByIdAndUserIdWithItems(@Param("id") Long id, @Param("userId") Long userId);

	@Query("""
			select o from ShopOrder o
			join fetch o.user
			order by o.createdAt desc
			""")
	List<ShopOrder> findAllWithCustomer();

	@Query("""
			select distinct o from ShopOrder o
			join fetch o.user
			left join fetch o.items
			where o.id = :id
			""")
	Optional<ShopOrder> findByIdWithDetails(@Param("id") Long id);

	@Query("""
			select o.user.id, count(o)
			from ShopOrder o
			group by o.user.id
			""")
	List<Object[]> countGroupedByUserId();
}
