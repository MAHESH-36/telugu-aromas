package com.teluguaromas.restaurant.repository;

import com.teluguaromas.restaurant.model.RestaurantSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RestaurantSettingsRepository extends JpaRepository<RestaurantSettings, Long> {
}
