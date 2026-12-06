package com.teluguaromas.restaurant.service;

import com.teluguaromas.restaurant.model.CustomerOrder;
import com.teluguaromas.restaurant.model.Payment;
import com.teluguaromas.restaurant.model.PaymentStatus;
import com.teluguaromas.restaurant.repository.PaymentRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {
    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    /**
     * Verifies that the order's line-item totals exactly equal the order's Final Bill amount.
     */
    public boolean verifyOrderBillMatchesItems(CustomerOrder order) {
        if (order == null || order.getItems() == null || order.getItems().isEmpty()) {
            return false;
        }
        BigDecimal computedTotal = order.getItems().stream()
                .map(line -> line.getUnitPrice().multiply(BigDecimal.valueOf(line.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal orderTotal = order.getTotalAmount().setScale(2, RoundingMode.HALF_UP);
        return computedTotal.compareTo(orderTotal) == 0;
    }

    /**
     * Customer submits UPI Transaction Reference (UTR) and paid amount after scanning restaurant UPI QR.
     * Enforces exact amount match and NEVER auto-marks payment as VERIFIED; moves strictly to PENDING_VERIFICATION.
     */
    @Transactional
    public Payment submitCustomerUpiPayment(String orderCode, String utrReference, BigDecimal reportedAmount) {
        Payment payment = paymentRepository.findByOrderOrderCode(orderCode)
                .orElseThrow(() -> new IllegalArgumentException("Payment record not found for order: " + orderCode));
        CustomerOrder order = payment.getOrder();
        if (!verifyOrderBillMatchesItems(order)) {
            throw new IllegalStateException("Order bill mismatch detected; please contact restaurant cashier.");
        }

        String cleanedUtr = utrReference == null ? "" : utrReference.trim().toUpperCase().replaceAll("\\s+", "");
        if (cleanedUtr.length() < 6 || cleanedUtr.length() > 30 || !cleanedUtr.matches("^[A-Z0-9-]+$")) {
            throw new IllegalArgumentException("Enter a valid 6 to 30 character UPI Transaction ID / UTR reference.");
        }
        if (reportedAmount == null || reportedAmount.setScale(2, RoundingMode.HALF_UP)
                .compareTo(order.getTotalAmount().setScale(2, RoundingMode.HALF_UP)) != 0) {
            throw new IllegalArgumentException("Reported payment amount ₹" + reportedAmount
                    + " does not match exact Final Bill ₹" + order.getTotalAmount());
        }

        payment.setCustomerUtr(cleanedUtr);
        payment.setCustomerReportedAmount(reportedAmount.setScale(2, RoundingMode.HALF_UP));
        payment.setMismatchReason(null);
        payment.setPaymentStatus(PaymentStatus.PENDING_VERIFICATION);
        return paymentRepository.save(payment);
    }

    /**
     * Staff/Admin verifies the UPI transaction against exact Final Bill amount before marking VERIFIED,
     * or flags a mismatch (VERIFICATION_FAILED).
     */
    @Transactional
    public Payment verifyPaymentByAdmin(
            Long paymentId,
            String adminUsername,
            PaymentStatus status,
            BigDecimal verifiedAmount,
            String mismatchReason) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found: " + paymentId));

        if (status == PaymentStatus.VERIFIED) {
            CustomerOrder order = payment.getOrder();
            if (!verifyOrderBillMatchesItems(order)) {
                throw new IllegalStateException("Order line items do not match order total.");
            }
            if (verifiedAmount == null || verifiedAmount.setScale(2, RoundingMode.HALF_UP)
                    .compareTo(order.getTotalAmount().setScale(2, RoundingMode.HALF_UP)) != 0) {
                throw new IllegalArgumentException("Verified amount ₹" + verifiedAmount
                        + " must exactly match Final Bill ₹" + order.getTotalAmount());
            }
            payment.setPaymentStatus(PaymentStatus.VERIFIED);
            payment.setVerifiedAmount(verifiedAmount.setScale(2, RoundingMode.HALF_UP));
            payment.setVerifiedByAdmin(adminUsername);
            payment.setVerifiedAt(LocalDateTime.now());
            payment.setMismatchReason(null);
        } else if (status == PaymentStatus.VERIFICATION_FAILED) {
            payment.setPaymentStatus(PaymentStatus.VERIFICATION_FAILED);
            payment.setVerifiedAmount(null);
            payment.setVerifiedByAdmin(null);
            payment.setVerifiedAt(null);
            payment.setMismatchReason(
                    mismatchReason != null && !mismatchReason.isBlank()
                            ? mismatchReason.trim()
                            : "Payment not matched in merchant UPI statement or amount differed from Final Bill.");
        } else {
            payment.setPaymentStatus(status);
            payment.setVerifiedAmount(null);
            payment.setVerifiedByAdmin(null);
            payment.setVerifiedAt(null);
            payment.setMismatchReason(null);
        }
        return paymentRepository.save(payment);
    }

    public List<Payment> getPendingVerificationPayments() {
        return paymentRepository.findByPaymentStatusOrderByUpdatedAtDesc(PaymentStatus.PENDING_VERIFICATION);
    }
}
