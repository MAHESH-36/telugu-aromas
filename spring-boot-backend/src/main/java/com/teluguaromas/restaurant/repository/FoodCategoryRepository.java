package com.teluguaromas.restaurant.repository;

import com.teluguaromas.restaurant.model.FoodCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FoodCategoryRepository extends JpaRepository<FoodCategory, Long> {
    List<FoodCategory> findAllByOrderByDisplayOrderAsc();
}
