package com.teluguaromas.restaurant.repository;

import com.teluguaromas.restaurant.model.Payment;
import com.teluguaromas.restaurant.model.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByOrderOrderCode(String orderCode);
    List<Payment> findByPaymentStatusOrderByUpdatedAtDesc(PaymentStatus status);
}
