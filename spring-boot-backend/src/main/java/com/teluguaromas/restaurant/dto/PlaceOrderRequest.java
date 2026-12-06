package com.teluguaromas.restaurant.dto;

import com.teluguaromas.restaurant.model.PortionType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class PlaceOrderRequest {
    @Min(1)
    private int tableNumber;

    private String customerNotes;

    @NotEmpty
    @Valid
    private List<OrderLineRequest> items;

    public static class OrderLineRequest {
        @NotNull
        private Long foodItemId;

        @NotNull
        private PortionType portionType;

        @Min(1)
        private int quantity;

        public Long getFoodItemId() { return foodItemId; }
        public void setFoodItemId(Long foodItemId) { this.foodItemId = foodItemId; }
        public PortionType getPortionType() { return portionType; }
        public void setPortionType(PortionType portionType) { this.portionType = portionType; }
        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }
    }

    public int getTableNumber() { return tableNumber; }
    public void setTableNumber(int tableNumber) { this.tableNumber = tableNumber; }
    public String getCustomerNotes() { return customerNotes; }
    public void setCustomerNotes(String customerNotes) { this.customerNotes = customerNotes; }
    public List<OrderLineRequest> getItems() { return items; }
    public void setItems(List<OrderLineRequest> items) { this.items = items; }
}
