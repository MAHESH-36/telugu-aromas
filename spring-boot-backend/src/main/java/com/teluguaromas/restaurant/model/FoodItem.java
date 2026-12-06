package com.teluguaromas.restaurant.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "food_item")
public class FoodItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private FoodCategory category;

    @NotBlank
    @Column(nullable = false, length = 140)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 255)
    private String tagline = "Freshly prepared Andhra favourite.";

    @Column(name = "food_components", columnDefinition = "TEXT")
    private String foodComponents;

    @Min(1)
    @Column(name = "prep_time_minutes", nullable = false)
    private int prepTimeMinutes = 10;

    @Enumerated(EnumType.STRING)
    @Column(name = "dietary_type", nullable = false, length = 20)
    private DietaryType dietaryType = DietaryType.VEG;

    @Column(nullable = false)
    private boolean available = true;

    @Column(name = "is_popular", nullable = false)
    private boolean popular;

    @Column(name = "is_today_special", nullable = false)
    private boolean todaySpecial;

    @Column(name = "is_andhra_special", nullable = false)
    private boolean andhraSpecial;

    @Column(name = "image_path", length = 500)
    private String imagePath;

    @Column(name = "ingredients_note", length = 255)
    private String ingredientsNote = "Sample ingredients (editable by restaurant admin)";

    @Column(name = "nutrition_note", length = 255)
    private String nutritionNote = "Estimated nutrition per Single Pack serving (editable by restaurant admin)";

    @Column(name = "calories_kcal", nullable = false)
    private int caloriesKcal = 350;

    @Column(name = "protein_grams", nullable = false, precision = 6, scale = 1)
    private BigDecimal proteinGrams = BigDecimal.valueOf(9.0);

    @Column(name = "carbs_grams", nullable = false, precision = 6, scale = 1)
    private BigDecimal carbsGrams = BigDecimal.valueOf(48.0);

    @Column(name = "fats_grams", nullable = false, precision = 6, scale = 1)
    private BigDecimal fatsGrams = BigDecimal.valueOf(12.0);

    @Column(name = "sugar_grams", nullable = false, precision = 6, scale = 1)
    private BigDecimal sugarGrams = BigDecimal.valueOf(3.0);

    @OneToMany(mappedBy = "foodItem", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<FoodIngredient> ingredients = new ArrayList<>();

    @OneToMany(mappedBy = "foodItem", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<FoodVariant> variants = new ArrayList<>();

    public BigDecimal getPriceForPortion(PortionType portion) {
        return variants.stream()
                .filter(v -> v.getPortionType() == portion && v.isAvailable())
                .map(FoodVariant::getPrice)
                .findFirst()
                .orElse(null);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public FoodCategory getCategory() { return category; }
    public void setCategory(FoodCategory category) { this.category = category; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public String getFoodComponents() { return foodComponents; }
    public void setFoodComponents(String foodComponents) { this.foodComponents = foodComponents; }
    public int getPrepTimeMinutes() { return prepTimeMinutes; }
    public void setPrepTimeMinutes(int prepTimeMinutes) { this.prepTimeMinutes = prepTimeMinutes; }
    public DietaryType getDietaryType() { return dietaryType; }
    public void setDietaryType(DietaryType dietaryType) { this.dietaryType = dietaryType; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
    public boolean isPopular() { return popular; }
    public void setPopular(boolean popular) { this.popular = popular; }
    public boolean isTodaySpecial() { return todaySpecial; }
    public void setTodaySpecial(boolean todaySpecial) { this.todaySpecial = todaySpecial; }
    public boolean isAndhraSpecial() { return andhraSpecial; }
    public void setAndhraSpecial(boolean andhraSpecial) { this.andhraSpecial = andhraSpecial; }
    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }
    public String getIngredientsNote() { return ingredientsNote; }
    public void setIngredientsNote(String ingredientsNote) { this.ingredientsNote = ingredientsNote; }
    public String getNutritionNote() { return nutritionNote; }
    public void setNutritionNote(String nutritionNote) { this.nutritionNote = nutritionNote; }
    public int getCaloriesKcal() { return caloriesKcal; }
    public void setCaloriesKcal(int caloriesKcal) { this.caloriesKcal = caloriesKcal; }
    public BigDecimal getProteinGrams() { return proteinGrams; }
    public void setProteinGrams(BigDecimal proteinGrams) { this.proteinGrams = proteinGrams; }
    public BigDecimal getCarbsGrams() { return carbsGrams; }
    public void setCarbsGrams(BigDecimal carbsGrams) { this.carbsGrams = carbsGrams; }
    public BigDecimal getFatsGrams() { return fatsGrams; }
    public void setFatsGrams(BigDecimal fatsGrams) { this.fatsGrams = fatsGrams; }
    public BigDecimal getSugarGrams() { return sugarGrams; }
    public void setSugarGrams(BigDecimal sugarGrams) { this.sugarGrams = sugarGrams; }
    public List<FoodIngredient> getIngredients() { return ingredients; }
    public void setIngredients(List<FoodIngredient> ingredients) { this.ingredients = ingredients; }
    public List<FoodVariant> getVariants() { return variants; }
    public void setVariants(List<FoodVariant> variants) { this.variants = variants; }
}
