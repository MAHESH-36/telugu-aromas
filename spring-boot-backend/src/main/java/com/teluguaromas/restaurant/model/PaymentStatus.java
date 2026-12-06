package com.teluguaromas.restaurant.model;

public enum PaymentStatus {
    UNPAID("Unpaid"),
    PENDING_VERIFICATION("Pending Verification"),
    VERIFIED("Verified & Paid"),
    VERIFICATION_FAILED("Verification Failed");

    private final String displayName;

    PaymentStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
