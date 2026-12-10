package com.balticactual.shop.repo;

import com.balticactual.shop.domain.OrderStatus;
import com.balticactual.shop.domain.ShopOrder;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ShopOrderRepository extends JpaRepository<ShopOrder, Long> {

    @EntityGraph(attributePaths = "items")
    @Query("select o from ShopOrder o where o.publicId = :publicId")
    Optional<ShopOrder> findDetailByPublicId(@Param("publicId") String publicId);

    @EntityGraph(attributePaths = "items")
    @Query("select o from ShopOrder o where o.id = :id")
    Optional<ShopOrder> findDetailById(@Param("id") Long id);

    /** Row lock: serialises payment callbacks and expiry for the same order. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from ShopOrder o where o.publicId = :publicId")
    Optional<ShopOrder> lockByPublicId(@Param("publicId") String publicId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from ShopOrder o where o.id = :id")
    Optional<ShopOrder> lockById(@Param("id") Long id);

    /** Admin list. Every filter is optional (null = not used). */
    @Query("""
            select o from ShopOrder o
            where (:status is null or o.status = :status)
              and (:from is null or o.createdAt >= :from)
              and (:to is null or o.createdAt < :to)
              and (:text is null
                   or lower(o.customerName) like :text escape '!'
                   or lower(o.customerEmail) like :text escape '!'
                   or o.id = :orderId)
            """)
    Page<ShopOrder> search(@Param("status") OrderStatus status,
                           @Param("from") Instant from,
                           @Param("to") Instant to,
                           @Param("text") String text,
                           @Param("orderId") Long orderId,
                           Pageable pageable);

    List<ShopOrder> findByStatusAndCreatedAtBefore(OrderStatus status, Instant before);
}
