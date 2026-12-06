package com.teluguaromas.restaurant.service;

import com.teluguaromas.restaurant.model.FoodItem;
import com.teluguaromas.restaurant.model.FoodVariant;
import com.teluguaromas.restaurant.model.PortionType;
import com.teluguaromas.restaurant.repository.FoodCategoryRepository;
import com.teluguaromas.restaurant.repository.FoodItemRepository;
import com.teluguaromas.restaurant.repository.FoodVariantRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MenuServiceTest {

    @Mock
    private FoodCategoryRepository categoryRepository;
    @Mock
    private FoodItemRepository foodItemRepository;
    @Mock
    private FoodVariantRepository variantRepository;

    @InjectMocks
    private MenuService menuService;

    @Test
    void updatePortionPricesStoresThreeIndependentPricesWithoutAutoMultiplying() {
        FoodItem dish = new FoodItem();
        dish.setId(1L);
        dish.setName("Paneer Cheese Dosa");

        when(foodItemRepository.findById(1L)).thenReturn(Optional.of(dish));
        when(variantRepository.findByFoodItemIdAndPortionType(anyLong(), any())).thenReturn(Optional.empty());
        when(variantRepository.save(any(FoodVariant.class))).thenAnswer(inv -> inv.getArgument(0));

        menuService.updatePortionPrices(
                1L,
                new BigDecimal("100.00"),
                new BigDecimal("185.00"),
                new BigDecimal("340.00")
        );

        verify(variantRepository, times(3)).save(any(FoodVariant.class));
        verify(variantRepository).save(argThat(v ->
                v.getPortionType() == PortionType.DOUBLE &&
                v.getPrice().compareTo(new BigDecimal("185.00")) == 0
        ));
    }
}
