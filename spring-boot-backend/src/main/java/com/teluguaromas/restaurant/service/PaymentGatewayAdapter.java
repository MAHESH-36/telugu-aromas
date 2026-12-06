package com.teluguaromas.restaurant.service;

import com.teluguaromas.restaurant.model.Payment;
import java.math.BigDecimal;

/**
 * Extensible gateway contract so Razorpay or other payment gateways
 * can be plugged in without refactoring core order & payment verification.
 */
public interface PaymentGatewayAdapter {
    String createPaymentOrderReference(String orderCode, BigDecimal amount);
    boolean verifyWebhookSignature(Payment payment, String gatewaySignature);
}
