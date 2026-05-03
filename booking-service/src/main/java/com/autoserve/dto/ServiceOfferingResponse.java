package com.autoserve.dto;

import lombok.Data;

import java.math.BigDecimal;

// Mirror of garage-service ServiceOfferingResponse — only fields booking-service needs
@Data
public class ServiceOfferingResponse {
    private Long id;
    private Long garageId;
    private String serviceName;
    private String serviceType;
    private Integer estimatedDurationHours;
    private BigDecimal basePrice;
    private String description;
}
