package com.teluguaromas.restaurant.model;

public enum OrderStatus {
    ORDER_RECEIVED("Order Received"),
    PREPARING("Preparing"),
    READY_TO_SERVE("Ready to Serve"),
    SERVED("Served"),
    COMPLETED("Completed");

    private final String displayName;

    OrderStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
