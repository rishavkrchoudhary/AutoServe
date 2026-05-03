package com.autoserve.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CompleteBookingRequest {

    @NotNull(message = "finalAmount is required")
    private BigDecimal finalAmount;

    private String completionNotes;
}
