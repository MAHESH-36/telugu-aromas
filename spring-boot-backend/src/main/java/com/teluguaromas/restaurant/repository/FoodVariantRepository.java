package com.teluguaromas.restaurant.repository;

import com.teluguaromas.restaurant.model.FoodVariant;
import com.teluguaromas.restaurant.model.PortionType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FoodVariantRepository extends JpaRepository<FoodVariant, Long> {
    Optional<FoodVariant> findByFoodItemIdAndPortionType(Long foodItemId, PortionType portionType);
}
