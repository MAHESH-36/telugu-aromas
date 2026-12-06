package com.teluguaromas.restaurant.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "restaurant_settings")
public class RestaurantSettings {
    @Id
    private Long id = 1L;

    @NotBlank
    @Column(name = "restaurant_name", nullable = false, length = 140)
    private String restaurantName = "TELUGU AROMAS";

    @Column(name = "outlet_name", length = 120)
    private String outletName = "Chintal Outlet";

    @Column(length = 400)
    private String address;

    @Column(name = "contact_number", length = 40)
    private String contactNumber;

    @Column(name = "opening_hours", length = 140)
    private String openingHours;

    @Column(name = "upi_instructions", length = 500)
    private String upiInstructions;

    @Column(name = "upi_qr_image_path", length = 500)
    private String upiQrImagePath;

    @Column(name = "upi_vpa", length = 140)
    private String upiVpa;

    @Column(name = "upi_merchant_name", length = 140)
    private String upiMerchantName = "TELUGU AROMAS";

    @Column(name = "logo_image_path", length = 500)
    private String logoImagePath;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getRestaurantName() { return restaurantName; }
    public void setRestaurantName(String restaurantName) { this.restaurantName = restaurantName; }
    public String getOutletName() { return outletName; }
    public void setOutletName(String outletName) { this.outletName = outletName; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
    public String getOpeningHours() { return openingHours; }
    public void setOpeningHours(String openingHours) { this.openingHours = openingHours; }
    public String getUpiInstructions() { return upiInstructions; }
    public void setUpiInstructions(String upiInstructions) { this.upiInstructions = upiInstructions; }
    public String getUpiQrImagePath() { return upiQrImagePath; }
    public void setUpiQrImagePath(String upiQrImagePath) { this.upiQrImagePath = upiQrImagePath; }
    public String getUpiVpa() { return upiVpa; }
    public void setUpiVpa(String upiVpa) { this.upiVpa = upiVpa; }
    public String getUpiMerchantName() { return upiMerchantName; }
    public void setUpiMerchantName(String upiMerchantName) { this.upiMerchantName = upiMerchantName; }
    public String getLogoImagePath() { return logoImagePath; }
    public void setLogoImagePath(String logoImagePath) { this.logoImagePath = logoImagePath; }
}
