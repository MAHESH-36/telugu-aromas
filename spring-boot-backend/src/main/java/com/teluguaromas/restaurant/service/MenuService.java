package com.teluguaromas.restaurant.service;

import com.teluguaromas.restaurant.model.*;
import com.teluguaromas.restaurant.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
public class MenuService {
    private final FoodCategoryRepository categoryRepository;
    private final FoodItemRepository foodItemRepository;
    private final FoodVariantRepository variantRepository;

    public MenuService(
            FoodCategoryRepository categoryRepository,
            FoodItemRepository foodItemRepository,
            FoodVariantRepository variantRepository) {
        this.categoryRepository = categoryRepository;
        this.foodItemRepository = foodItemRepository;
        this.variantRepository = variantRepository;
    }

    public List<FoodCategory> getAllCategories() {
        return categoryRepository.findAllByOrderByDisplayOrderAsc();
    }

    public List<FoodItem> getAllFoodItems() {
        return foodItemRepository.findAll();
    }

    public FoodItem getFoodItemById(Long id) {
        return foodItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Food item not found: " + id));
    }

    public List<FoodItem> getMenuByCategoryOrSearch(Long categoryId, String query) {
        if (query != null && !query.isBlank()) {
            return foodItemRepository.searchMenu(query.trim());
        }
        if (categoryId != null) {
            return foodItemRepository.findByCategoryIdOrderByNameAsc(categoryId);
        }
        return foodItemRepository.findAll();
    }

    public List<FoodItem> getPopularDishes() {
        return foodItemRepository.findByPopularTrueAndAvailableTrue();
    }

    public List<FoodItem> getTodaysSpecials() {
        return foodItemRepository.findByTodaySpecialTrueAndAvailableTrue();
    }

    @Transactional
    public FoodItem saveFoodItem(
            FoodItem item,
            BigDecimal singlePrice,
            BigDecimal doublePrice,
            BigDecimal familyPrice,
            List<String> ingredientNames) {
        FoodItem saved = foodItemRepository.save(item);

        upsertVariant(saved, PortionType.SINGLE, singlePrice);
        upsertVariant(saved, PortionType.DOUBLE, doublePrice);
        upsertVariant(saved, PortionType.FAMILY, familyPrice);

        saved.getIngredients().clear();
        if (ingredientNames != null) {
            for (String raw : ingredientNames) {
                if (raw != null && !raw.isBlank()) {
                    FoodIngredient ing = new FoodIngredient();
                    ing.setFoodItem(saved);
                    ing.setIngredientName(raw.trim());
                    ing.setSample(false);
                    saved.getIngredients().add(ing);
                }
            }
        }
        return foodItemRepository.save(saved);
    }

    @Transactional
    public void updatePortionPrices(
            Long foodItemId,
            BigDecimal singlePrice,
            BigDecimal doublePrice,
            BigDecimal familyPrice) {
        FoodItem item = getFoodItemById(foodItemId);
        upsertVariant(item, PortionType.SINGLE, singlePrice);
        upsertVariant(item, PortionType.DOUBLE, doublePrice);
        upsertVariant(item, PortionType.FAMILY, familyPrice);
    }

    @Transactional
    public FoodItem quickUpdateMenuItem(
            Long foodItemId,
            int prepTimeMinutes,
            boolean available,
            BigDecimal singlePrice,
            BigDecimal doublePrice,
            BigDecimal familyPrice,
            String ingredientsCsv) {
        FoodItem item = getFoodItemById(foodItemId);
        item.setPrepTimeMinutes(Math.max(1, prepTimeMinutes));
        item.setAvailable(available);

        upsertVariant(item, PortionType.SINGLE, singlePrice);
        upsertVariant(item, PortionType.DOUBLE, doublePrice);
        upsertVariant(item, PortionType.FAMILY, familyPrice);

        if (ingredientsCsv != null) {
            item.getIngredients().clear();
            for (String raw : ingredientsCsv.split(",")) {
                if (!raw.isBlank()) {
                    FoodIngredient ing = new FoodIngredient();
                    ing.setFoodItem(item);
                    ing.setIngredientName(raw.trim());
                    ing.setSample(false);
                    item.getIngredients().add(ing);
                }
            }
        }
        return foodItemRepository.save(item);
    }

    private void upsertVariant(FoodItem item, PortionType portionType, BigDecimal price) {
        FoodVariant variant = variantRepository
                .findByFoodItemIdAndPortionType(item.getId(), portionType)
                .orElseGet(() -> {
                    FoodVariant v = new FoodVariant();
                    v.setFoodItem(item);
                    v.setPortionType(portionType);
                    return v;
                });
        variant.setPrice(price);
        variantRepository.save(variant);
    }

    @Transactional
    public void deleteFoodItem(Long id) {
        foodItemRepository.deleteById(id);
    }
}
