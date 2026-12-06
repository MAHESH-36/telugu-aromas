package com.teluguaromas.restaurant.repository;

import com.teluguaromas.restaurant.model.RestaurantTable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RestaurantTableRepository extends JpaRepository<RestaurantTable, Long> {
    Optional<RestaurantTable> findByTableNumber(int tableNumber);
    Optional<RestaurantTable> findByTableCodeIgnoreCase(String tableCode);
    List<RestaurantTable> findAllByOrderByTableNumberAsc();
}
