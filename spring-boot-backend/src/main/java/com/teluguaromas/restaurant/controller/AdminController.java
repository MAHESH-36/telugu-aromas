package com.teluguaromas.restaurant.controller;

import com.teluguaromas.restaurant.model.*;
import com.teluguaromas.restaurant.repository.CustomerOrderRepository;
import com.teluguaromas.restaurant.repository.FoodCategoryRepository;
import com.teluguaromas.restaurant.repository.RestaurantSettingsRepository;
import com.teluguaromas.restaurant.repository.RestaurantTableRepository;
import com.teluguaromas.restaurant.service.*;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Controller
@RequestMapping("/admin")
public class AdminController {
    private final MenuService menuService;
    private final OrderService orderService;
    private final PaymentService paymentService;
    private final QrCodeService qrCodeService;
    private final FileStorageService fileStorageService;
    private final CustomerOrderRepository orderRepository;
    private final FoodCategoryRepository categoryRepository;
    private final RestaurantTableRepository tableRepository;
    private final RestaurantSettingsRepository settingsRepository;

    public AdminController(
            MenuService menuService,
            OrderService orderService,
            PaymentService paymentService,
            QrCodeService qrCodeService,
            FileStorageService fileStorageService,
            CustomerOrderRepository orderRepository,
            FoodCategoryRepository categoryRepository,
            RestaurantTableRepository tableRepository,
            RestaurantSettingsRepository settingsRepository) {
        this.menuService = menuService;
        this.orderService = orderService;
        this.paymentService = paymentService;
        this.qrCodeService = qrCodeService;
        this.fileStorageService = fileStorageService;
        this.orderRepository = orderRepository;
        this.categoryRepository = categoryRepository;
        this.tableRepository = tableRepository;
        this.settingsRepository = settingsRepository;
    }

    @GetMapping("/login")
    public String loginPage() {
        return "admin/login";
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        RestaurantSettings settings = settingsRepository.findById(1L).orElse(new RestaurantSettings());
        model.addAttribute("settings", settings);
        model.addAttribute("totalOrders", orderRepository.count());
        model.addAttribute("todayOrders", orderService.countTodayOrders());
        model.addAttribute("pendingOrders", orderRepository.countByStatusNot(OrderStatus.COMPLETED));
        model.addAttribute("completedOrders", orderRepository.countByStatus(OrderStatus.COMPLETED));
        model.addAttribute("totalSales", orderService.calculateTotalSales());
        model.addAttribute("categories", menuService.getAllCategories());
        model.addAttribute("foodItems", menuService.getAllFoodItems());
        model.addAttribute("orders", orderService.getAllOrdersDesc());
        model.addAttribute("tables", tableRepository.findAllByOrderByTableNumberAsc());
        model.addAttribute("orderStatuses", OrderStatus.values());
        return "admin/dashboard";
    }

    @PostMapping("/food/save")
    public String saveFoodItem(
            @RequestParam(required = false) Long id,
            @RequestParam String name,
            @RequestParam(required = false) String tagline,
            @RequestParam Long categoryId,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String foodComponents,
            @RequestParam int prepTimeMinutes,
            @RequestParam DietaryType dietaryType,
            @RequestParam(defaultValue = "false") boolean available,
            @RequestParam(required = false) BigDecimal singlePrice,
            @RequestParam(required = false) BigDecimal doublePrice,
            @RequestParam(required = false) BigDecimal familyPrice,
            @RequestParam(required = false) Integer caloriesKcal,
            @RequestParam(required = false) BigDecimal proteinGrams,
            @RequestParam(required = false) BigDecimal carbsGrams,
            @RequestParam(required = false) BigDecimal fatsGrams,
            @RequestParam(required = false) BigDecimal sugarGrams,
            @RequestParam(required = false) String ingredientsCsv,
            @RequestParam(required = false) MultipartFile imageFile) {

        FoodItem item = (id != null) ? menuService.getFoodItemById(id) : new FoodItem();
        FoodCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));

        item.setName(name.trim());
        if (tagline != null && !tagline.isBlank()) {
            item.setTagline(tagline.trim());
        }
        item.setCategory(category);
        item.setDescription(description);
        item.setFoodComponents(foodComponents);
        item.setPrepTimeMinutes(Math.max(1, prepTimeMinutes));
        item.setDietaryType(dietaryType);
        item.setAvailable(available);

        if (caloriesKcal != null && caloriesKcal >= 0) item.setCaloriesKcal(caloriesKcal);
        if (proteinGrams != null) item.setProteinGrams(proteinGrams);
        if (carbsGrams != null) item.setCarbsGrams(carbsGrams);
        if (fatsGrams != null) item.setFatsGrams(fatsGrams);
        if (sugarGrams != null) item.setSugarGrams(sugarGrams);

        if (imageFile != null && !imageFile.isEmpty()) {
            item.setImagePath(fileStorageService.storeSecureImage(imageFile, "dish"));
        }

        List<String> ingredients = ingredientsCsv == null
                ? List.of()
                : Arrays.stream(ingredientsCsv.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();

        menuService.saveFoodItem(item, singlePrice, doublePrice, familyPrice, ingredients);
        return "redirect:/admin/dashboard#food";
    }

    @PostMapping("/food/{id}/delete")
    public String deleteFoodItem(@PathVariable Long id) {
        menuService.deleteFoodItem(id);
        return "redirect:/admin/dashboard#food";
    }

    @PostMapping("/pricing/update")
    public String updatePrices(
            @RequestParam Long foodItemId,
            @RequestParam(defaultValue = "10") int prepTimeMinutes,
            @RequestParam(defaultValue = "false") boolean available,
            @RequestParam(required = false) BigDecimal singlePrice,
            @RequestParam(required = false) BigDecimal doublePrice,
            @RequestParam(required = false) BigDecimal familyPrice,
            @RequestParam(required = false) String ingredientsCsv) {
        menuService.quickUpdateMenuItem(
                foodItemId,
                prepTimeMinutes,
                available,
                singlePrice,
                doublePrice,
                familyPrice,
                ingredientsCsv
        );
        return "redirect:/admin/dashboard#pricing";
    }

    @PostMapping("/orders/{id}/status")
    public String updateOrderStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        orderService.updateOrderStatus(id, status);
        return "redirect:/admin/dashboard#orders";
    }

    @PostMapping("/payments/{id}/verify")
    public String verifyPayment(
            @PathVariable Long id,
            @RequestParam PaymentStatus status,
            @RequestParam(required = false) BigDecimal verifiedAmount,
            @RequestParam(required = false) String mismatchReason,
            Authentication authentication) {
        paymentService.verifyPaymentByAdmin(id, authentication.getName(), status, verifiedAmount, mismatchReason);
        return "redirect:/admin/dashboard#payments";
    }

    @PostMapping("/settings/save")
    public String saveSettings(
            @RequestParam String restaurantName,
            @RequestParam String outletName,
            @RequestParam String address,
            @RequestParam String contactNumber,
            @RequestParam String openingHours,
            @RequestParam String upiInstructions,
            @RequestParam(required = false) String upiVpa,
            @RequestParam(required = false) String upiMerchantName,
            @RequestParam(required = false) MultipartFile upiQrFile,
            @RequestParam(required = false) MultipartFile logoFile) {
        RestaurantSettings settings = settingsRepository.findById(1L).orElse(new RestaurantSettings());
        settings.setId(1L);
        settings.setRestaurantName(restaurantName);
        settings.setOutletName(outletName);
        settings.setAddress(address);
        settings.setContactNumber(contactNumber);
        settings.setOpeningHours(openingHours);
        settings.setUpiInstructions(upiInstructions);
        settings.setUpiVpa(upiVpa);
        if (upiMerchantName != null && !upiMerchantName.isBlank()) {
            settings.setUpiMerchantName(upiMerchantName);
        }

        if (upiQrFile != null && !upiQrFile.isEmpty()) {
            settings.setUpiQrImagePath(fileStorageService.storeSecureImage(upiQrFile, "upi-qr"));
        }
        if (logoFile != null && !logoFile.isEmpty()) {
            settings.setLogoImagePath(fileStorageService.storeSecureImage(logoFile, "logo"));
        }
        settingsRepository.save(settings);
        return "redirect:/admin/dashboard#settings";
    }

    @PostMapping("/tables/add")
    public String addTable(@RequestParam int tableNumber, @RequestParam int seatingCapacity) {
        if (tableRepository.findByTableNumber(tableNumber).isEmpty()) {
            RestaurantTable t = new RestaurantTable();
            t.setTableNumber(tableNumber);
            t.setSeatingCapacity(Math.max(1, seatingCapacity));
            tableRepository.save(t);
        }
        return "redirect:/admin/dashboard#tables";
    }

    @GetMapping(value = "/tables/{tableNumber}/qr.png", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> downloadTableQr(@PathVariable int tableNumber) {
        byte[] png = qrCodeService.generateTableQrPng(tableNumber, 360, 360);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=TeluguAromas-Table-" + tableNumber + ".png")
                .body(png);
    }
}
