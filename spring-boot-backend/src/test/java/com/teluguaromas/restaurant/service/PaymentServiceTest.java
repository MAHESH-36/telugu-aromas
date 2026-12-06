package com.teluguaromas.restaurant.service;

import com.teluguaromas.restaurant.model.Payment;
import com.teluguaromas.restaurant.model.PaymentStatus;
import com.teluguaromas.restaurant.repository.PaymentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @InjectMocks
    private PaymentService paymentService;

    @Test
    void customerNotificationMovesToPendingVerificationNeverVerified() {
        Payment payment = new Payment();
        payment.setPaymentStatus(PaymentStatus.UNPAID);

        when(paymentRepository.findByOrderOrderCode("TA-1001")).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        Payment updated = paymentService.markCustomerPaymentSubmitted("TA-1001");
        assertEquals(PaymentStatus.PENDING_VERIFICATION, updated.getPaymentStatus());
        assertNull(updated.getVerifiedByAdmin());
    }

    @Test
    void staffVerificationSetsVerifiedAndRecordsAdmin() {
        Payment payment = new Payment();
        payment.setPaymentStatus(PaymentStatus.PENDING_VERIFICATION);

        when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        Payment verified = paymentService.verifyPaymentByAdmin(1L, "admin", PaymentStatus.VERIFIED);
        assertEquals(PaymentStatus.VERIFIED, verified.getPaymentStatus());
        assertEquals("admin", verified.getVerifiedByAdmin());
        assertNotNull(verified.getVerifiedAt());
    }
}
