package com.teluguaromas.restaurant.service;

import com.teluguaromas.restaurant.dto.PlaceOrderRequest;
import com.teluguaromas.restaurant.model.*;
import com.teluguaromas.restaurant.repository.CustomerOrderRepository;
import com.teluguaromas.restaurant.repository.FoodItemRepository;
import com.teluguaromas.restaurant.repository.RestaurantTableRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private CustomerOrderRepository orderRepository;
    @Mock
    private FoodItemRepository foodItemRepository;
    @Mock
    private RestaurantTableRepository tableRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    void placeOrderUsesExactBigDecimalPricesAndGeneratesUnpaidPayment() {
        RestaurantTable table = new RestaurantTable();
        table.setTableNumber(5);

        FoodItem dosa = new FoodItem();
        dosa.setId(2L);
        dosa.setName("Masala Dosa");
        dosa.setPrepTimeMinutes(10);
        dosa.setAvailable(true);

        FoodVariant single = new FoodVariant();
        single.setFoodItem(dosa);
        single.setPortionType(PortionType.SINGLE);
        single.setPrice(new BigDecimal("81.60"));
        dosa.setVariants(List.of(single));

        when(tableRepository.findByTableNumber(5)).thenReturn(Optional.of(table));
        when(foodItemRepository.findById(2L)).thenReturn(Optional.of(dosa));
        when(orderRepository.save(any(CustomerOrder.class))).thenAnswer(inv -> inv.getArgument(0));

        PlaceOrderRequest req = new PlaceOrderRequest();
        req.setTableNumber(5);
        PlaceOrderRequest.OrderLineRequest line = new PlaceOrderRequest.OrderLineRequest();
        line.setFoodItemId(2L);
        line.setPortionType(PortionType.SINGLE);
        line.setQuantity(3);
        req.setItems(List.of(line));

        CustomerOrder saved = orderService.placeOrder(req);

        assertEquals(new BigDecimal("244.80"), saved.getTotalAmount());
        assertEquals(OrderStatus.ORDER_RECEIVED, saved.getStatus());
        assertEquals(PaymentStatus.UNPAID, saved.getPayment().getPaymentStatus());
        assertEquals("T-05", saved.getTable().getTableCode());
    }

    @Test
    void placeOrderRejectsUnpricedPortion() {
        RestaurantTable table = new RestaurantTable();
        table.setTableNumber(1);

        FoodItem biryani = new FoodItem();
        biryani.setId(29L);
        biryani.setName("Nalli Bokka Biryani");
        biryani.setAvailable(true);
        FoodVariant unpriced = new FoodVariant();
        unpriced.setPortionType(PortionType.SINGLE);
        unpriced.setPrice(null);
        biryani.setVariants(List.of(unpriced));

        when(tableRepository.findByTableNumber(1)).thenReturn(Optional.of(table));
        when(foodItemRepository.findById(29L)).thenReturn(Optional.of(biryani));

        PlaceOrderRequest req = new PlaceOrderRequest();
        req.setTableNumber(1);
        PlaceOrderRequest.OrderLineRequest line = new PlaceOrderRequest.OrderLineRequest();
        line.setFoodItemId(29L);
        line.setPortionType(PortionType.SINGLE);
        line.setQuantity(1);
        req.setItems(List.of(line));

        assertThrows(IllegalStateException.class, () -> orderService.placeOrder(req));
    }
}
