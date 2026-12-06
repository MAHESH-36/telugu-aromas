package com.teluguaromas.restaurant.controller;

import com.teluguaromas.restaurant.model.CustomerOrder;
import com.teluguaromas.restaurant.model.FoodItem;
import com.teluguaromas.restaurant.model.RestaurantSettings;
import com.teluguaromas.restaurant.model.RestaurantTable;
import com.teluguaromas.restaurant.repository.RestaurantSettingsRepository;
import com.teluguaromas.restaurant.repository.RestaurantTableRepository;
import com.teluguaromas.restaurant.service.MenuService;
import com.teluguaromas.restaurant.service.OrderService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@Controller
public class CustomerController {
    private final MenuService menuService;
    private final OrderService orderService;
    private final RestaurantTableRepository tableRepository;
    private final RestaurantSettingsRepository settingsRepository;

    public CustomerController(
            MenuService menuService,
            OrderService orderService,
            RestaurantTableRepository tableRepository,
            RestaurantSettingsRepository settingsRepository) {
        this.menuService = menuService;
        this.orderService = orderService;
        this.tableRepository = tableRepository;
        this.settingsRepository = settingsRepository;
    }

    @GetMapping({"/", "/menu"})
    public String showMenu(
            @RequestParam(name = "table", required = false, defaultValue = "1") int tableNumber,
            @RequestParam(name = "categoryId", required = false) Long categoryId,
            @RequestParam(name = "q", required = false) String query,
            Model model) {
        RestaurantTable table = tableRepository.findByTableNumber(tableNumber)
                .orElseGet(() -> {
                    RestaurantTable fallback = new RestaurantTable();
                    fallback.setTableNumber(Math.max(1, tableNumber));
                    return fallback;
                });

        List<FoodItem> items = menuService.getMenuByCategoryOrSearch(categoryId, query);
        RestaurantSettings settings = settingsRepository.findById(1L).orElse(new RestaurantSettings());

        model.addAttribute("settings", settings);
        model.addAttribute("table", table);
        model.addAttribute("categories", menuService.getAllCategories());
        model.addAttribute("popularDishes", menuService.getPopularDishes());
        model.addAttribute("todaysSpecials", menuService.getTodaysSpecials());
        model.addAttribute("foodItems", items);
        model.addAttribute("selectedCategoryId", categoryId);
        model.addAttribute("searchQuery", query == null ? "" : query);
        return "customer/menu";
    }

    @GetMapping("/food/{id}")
    public String showFoodDetail(
            @PathVariable Long id,
            @RequestParam(name = "table", required = false, defaultValue = "1") int tableNumber,
            Model model) {
        FoodItem dish = menuService.getFoodItemById(id);
        RestaurantSettings settings = settingsRepository.findById(1L).orElse(new RestaurantSettings());
        model.addAttribute("settings", settings);
        model.addAttribute("dish", dish);
        model.addAttribute("tableNumber", tableNumber);
        model.addAttribute("tableCode", String.format("T-%02d", tableNumber));
        return "customer/food-detail";
    }

    @GetMapping("/orders/{orderCode}")
    public String showOrderStatus(@PathVariable String orderCode, Model model) {
        CustomerOrder order = orderService.getByOrderCode(orderCode);
        RestaurantSettings settings = settingsRepository.findById(1L).orElse(new RestaurantSettings());
        model.addAttribute("settings", settings);
        model.addAttribute("order", order);
        return "customer/order-status";
    }
}
