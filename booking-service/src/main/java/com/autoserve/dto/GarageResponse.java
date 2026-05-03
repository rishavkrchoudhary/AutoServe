package com.autoserve.dto;

import lombok.Data;

// Mirror of garage-service GarageResponse — only fields booking-service needs
@Data
public class GarageResponse {
    private Long id;
    private Long mechanicId;
    private String mechanicName;
    private String garageName;
    private String garageAddress;
    private boolean active;
}
