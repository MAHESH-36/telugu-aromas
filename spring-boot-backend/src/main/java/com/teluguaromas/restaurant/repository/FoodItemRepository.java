package com.teluguaromas.restaurant.repository;

import com.teluguaromas.restaurant.model.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {
    List<FoodItem> findByCategoryIdOrderByNameAsc(Long categoryId);
    List<FoodItem> findByPopularTrueAndAvailableTrue();
    List<FoodItem> findByTodaySpecialTrueAndAvailableTrue();
    List<FoodItem> findByAndhraSpecialTrue();

    @Query("SELECT f FROM FoodItem f WHERE LOWER(f.name) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(f.description) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<FoodItem> searchMenu(@Param("q") String query);
}
