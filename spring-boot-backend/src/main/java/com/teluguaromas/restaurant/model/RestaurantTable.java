package com.teluguaromas.restaurant.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "restaurant_table")
public class RestaurantTable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Min(1)
    @Column(name = "table_number", nullable = false, unique = true)
    private int tableNumber;

    @NotBlank
    @Column(name = "table_code", nullable = false, unique = true, length = 16)
    private String tableCode;

    @Min(1)
    @Column(name = "seating_capacity", nullable = false)
    private int seatingCapacity = 4;

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public int getTableNumber() { return tableNumber; }
    public void setTableNumber(int tableNumber) {
        this.tableNumber = tableNumber;
        this.tableCode = String.format("T-%02d", tableNumber);
    }
    public String getTableCode() { return tableCode; }
    public void setTableCode(String tableCode) { this.tableCode = tableCode; }
    public int getSeatingCapacity() { return seatingCapacity; }
    public void setSeatingCapacity(int seatingCapacity) { this.seatingCapacity = seatingCapacity; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
