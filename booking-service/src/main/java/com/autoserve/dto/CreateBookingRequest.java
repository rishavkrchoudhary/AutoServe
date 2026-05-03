package com.autoserve.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class CreateBookingRequest {

    @NotNull(message = "garageId is required")
    private Long garageId;

    @NotNull(message = "serviceOfferingId is required")
    private Long serviceOfferingId;

    @NotNull(message = "scheduledDate is required")
    private LocalDate scheduledDate;

    @NotNull(message = "scheduledTime is required")
    private LocalTime scheduledTime;

    private String problemDescription;

    // Vehicle info sent by the customer at booking time
    private String vehicleNumber;
    private String vehicleMake;
    private String vehicleModel;
}
