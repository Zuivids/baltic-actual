package com.balticactual.shop.repo;

import com.balticactual.shop.domain.OrderStatus;
import com.balticactual.shop.domain.ShopOrder;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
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

    List<ShopOrder> findAllByOrderByIdDesc(Pageable pageable);

    List<ShopOrder> findByStatusAndCreatedAtBefore(OrderStatus status, Instant before);
}
