package com.teluguaromas.restaurant.service;

import com.teluguaromas.restaurant.dto.PlaceOrderRequest;
import com.teluguaromas.restaurant.model.*;
import com.teluguaromas.restaurant.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {
    private final CustomerOrderRepository orderRepository;
    private final FoodItemRepository foodItemRepository;
    private final RestaurantTableRepository tableRepository;

    public OrderService(
            CustomerOrderRepository orderRepository,
            FoodItemRepository foodItemRepository,
            RestaurantTableRepository tableRepository) {
        this.orderRepository = orderRepository;
        this.foodItemRepository = foodItemRepository;
        this.tableRepository = tableRepository;
    }

    @Transactional
    public CustomerOrder placeOrder(PlaceOrderRequest request) {
        RestaurantTable table = tableRepository.findByTableNumber(request.getTableNumber())
                .orElseThrow(() -> new IllegalArgumentException("Invalid table number: " + request.getTableNumber()));

        CustomerOrder order = new CustomerOrder();
        order.setOrderCode("TA-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        order.setTable(table);
        order.setStatus(OrderStatus.ORDER_RECEIVED);
        order.setCustomerNotes(request.getCustomerNotes());

        BigDecimal totalAmount = BigDecimal.ZERO;
        int maxPrep = 0;
        int totalQty = 0;

        for (PlaceOrderRequest.OrderLineRequest lineReq : request.getItems()) {
            FoodItem dish = foodItemRepository.findById(lineReq.getFoodItemId())
                    .orElseThrow(() -> new IllegalArgumentException("Dish not found: " + lineReq.getFoodItemId()));

            if (!dish.isAvailable()) {
                throw new IllegalStateException("Dish is currently unavailable: " + dish.getName());
            }

            BigDecimal unitPrice = dish.getPriceForPortion(lineReq.getPortionType());
            if (unitPrice == null) {
                throw new IllegalStateException(
                        "Portion " + lineReq.getPortionType() + " is not priced yet for " + dish.getName());
                }

            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(lineReq.getQuantity()));
            totalAmount = totalAmount.add(lineTotal);
            maxPrep = Math.max(maxPrep, dish.getPrepTimeMinutes());
            totalQty += lineReq.getQuantity();

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setFoodItem(dish);
            orderItem.setPortionType(lineReq.getPortionType());
            orderItem.setQuantity(lineReq.getQuantity());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setLineTotal(lineTotal);
            order.getItems().add(orderItem);
        }

        int extraDishBuffer = Math.min(15, Math.max(0, request.getItems().size() - 1) * 2);
        int volumeBuffer = totalQty > 4 ? Math.min(10, (totalQty - 4)) : 0;
        order.setEstimatedPrepMinutes(maxPrep + extraDishBuffer + volumeBuffer);
        order.setTotalAmount(totalAmount);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(totalAmount);
        payment.setPaymentStatus(PaymentStatus.UNPAID);
        order.setPayment(payment);

        return orderRepository.save(order);
    }

    @Transactional
    public CustomerOrder updateOrderStatus(Long orderId, OrderStatus nextStatus) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));
        order.setStatus(nextStatus);
        return orderRepository.save(order);
    }

    public CustomerOrder getByOrderCode(String orderCode) {
        return orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderCode));
    }

    public List<CustomerOrder> getAllOrdersDesc() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    public long countTodayOrders() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        return orderRepository.countByCreatedAtAfter(startOfDay);
    }

    public BigDecimal calculateTotalSales() {
        return orderRepository.findAll().stream()
                .map(CustomerOrder::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
