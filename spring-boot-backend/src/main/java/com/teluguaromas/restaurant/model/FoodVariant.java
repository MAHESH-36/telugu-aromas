package com.teluguaromas.restaurant.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import java.math.BigDecimal;

@Entity
@Table(
    name = "food_variants",
    uniqueConstraints = @UniqueConstraint(name = "uq_food_portion", columnNames = {"food_item_id", "portion_type"})
)
public class FoodVariant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "food_item_id", nullable = false)
    private FoodItem foodItem;

    @Enumerated(EnumType.STRING)
    @Column(name = "portion_type", nullable = false, length = 20)
    private PortionType portionType;

    @DecimalMin(value = "0.00", inclusive = false)
    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private boolean available = true;

    public Long getId() { return id; }
    public FoodItem getFoodItem() { return foodItem; }
    public void setFoodItem(FoodItem foodItem) { this.foodItem = foodItem; }
    public PortionType getPortionType() { return portionType; }
    public void setPortionType(PortionType portionType) { this.portionType = portionType; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
}
