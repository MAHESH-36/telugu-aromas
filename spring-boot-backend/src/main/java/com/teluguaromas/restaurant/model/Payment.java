package com.teluguaromas.restaurant.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment")
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false, unique = true)
    private CustomerOrder order;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "payment_method", nullable = false, length = 32)
    private String paymentMethod = "UPI_QR";

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 32)
    private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

    @Column(name = "customer_utr", length = 64)
    private String customerUtr;

    @Column(name = "customer_reported_amount", precision = 10, scale = 2)
    private BigDecimal customerReportedAmount;

    @Column(name = "verified_amount", precision = 10, scale = 2)
    private BigDecimal verifiedAmount;

    @Column(name = "mismatch_reason", length = 400)
    private String mismatchReason;

    @Column(name = "gateway_reference", length = 120)
    private String gatewayReference;

    @Column(name = "verified_by_admin", length = 64)
    private String verifiedByAdmin;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public CustomerOrder getOrder() { return order; }
    public void setOrder(CustomerOrder order) { this.order = order; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public PaymentStatus getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; }
    public String getCustomerUtr() { return customerUtr; }
    public void setCustomerUtr(String customerUtr) { this.customerUtr = customerUtr; }
    public BigDecimal getCustomerReportedAmount() { return customerReportedAmount; }
    public void setCustomerReportedAmount(BigDecimal customerReportedAmount) { this.customerReportedAmount = customerReportedAmount; }
    public BigDecimal getVerifiedAmount() { return verifiedAmount; }
    public void setVerifiedAmount(BigDecimal verifiedAmount) { this.verifiedAmount = verifiedAmount; }
    public String getMismatchReason() { return mismatchReason; }
    public void setMismatchReason(String mismatchReason) { this.mismatchReason = mismatchReason; }
    public String getGatewayReference() { return gatewayReference; }
    public void setGatewayReference(String gatewayReference) { this.gatewayReference = gatewayReference; }
    public String getVerifiedByAdmin() { return verifiedByAdmin; }
    public void setVerifiedByAdmin(String verifiedByAdmin) { this.verifiedByAdmin = verifiedByAdmin; }
    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }
}
