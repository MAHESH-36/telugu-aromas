package com.teluguaromas.restaurant.model;

public enum PortionType {
    SINGLE("Single Pack"),
    DOUBLE("Double Pack"),
    FAMILY("Family Pack");

    private final String label;

    PortionType(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
