package com.teluguaromas.restaurant.repository;

import com.teluguaromas.restaurant.model.CustomerOrder;
import com.teluguaromas.restaurant.model.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
    Optional<CustomerOrder> findByOrderCode(String orderCode);
    List<CustomerOrder> findAllByOrderByCreatedAtDesc();
    List<CustomerOrder> findByTableTableNumberOrderByCreatedAtDesc(int tableNumber);
    long countByCreatedAtAfter(LocalDateTime startOfDay);
    long countByStatus(OrderStatus status);
    long countByStatusNot(OrderStatus status);
}
