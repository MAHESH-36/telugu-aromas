package com.teluguaromas.restaurant.controller;

import com.teluguaromas.restaurant.dto.PlaceOrderRequest;
import com.teluguaromas.restaurant.model.CustomerOrder;
import com.teluguaromas.restaurant.model.Payment;
import com.teluguaromas.restaurant.service.OrderService;
import com.teluguaromas.restaurant.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderRestController {
    private final OrderService orderService;
    private final PaymentService paymentService;

    public OrderRestController(OrderService orderService, PaymentService paymentService) {
        this.orderService = orderService;
        this.paymentService = paymentService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> placeOrder(@Valid @RequestBody PlaceOrderRequest request) {
        CustomerOrder order = orderService.placeOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "orderCode", order.getOrderCode(),
                "tableCode", order.getTable().getTableCode(),
                "totalAmount", order.getTotalAmount(),
                "estimatedPrepMinutes", order.getEstimatedPrepMinutes(),
                "status", order.getStatus().getDisplayName()
        ));
    }

    @GetMapping("/{orderCode}")
    public ResponseEntity<Map<String, Object>> getOrderStatus(@PathVariable String orderCode) {
        CustomerOrder order = orderService.getByOrderCode(orderCode);
        return ResponseEntity.ok(Map.of(
                "orderCode", order.getOrderCode(),
                "status", order.getStatus().getDisplayName(),
                "paymentStatus", order.getPayment().getPaymentStatus().getDisplayName(),
                "totalAmount", order.getTotalAmount()
        ));
    }

    @PostMapping("/{orderCode}/payment-submitted")
    public ResponseEntity<Map<String, Object>> markPaymentSubmitted(
            @PathVariable String orderCode,
            @RequestBody Map<String, Object> body) {
        String utr = body.get("utrReference") != null ? String.valueOf(body.get("utrReference")) : "";
        java.math.BigDecimal reportedAmount = body.get("reportedAmount") != null
                ? new java.math.BigDecimal(String.valueOf(body.get("reportedAmount")))
                : null;
        Payment payment = paymentService.submitCustomerUpiPayment(orderCode, utr, reportedAmount);
        return ResponseEntity.ok(Map.of(
                "orderCode", orderCode,
                "paymentStatus", payment.getPaymentStatus().getDisplayName(),
                "customerUtr", payment.getCustomerUtr(),
                "customerReportedAmount", payment.getCustomerReportedAmount()
        ));
    }
}
