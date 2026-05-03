package com.autoserve.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PayBillRequest {

    @NotBlank(message = "cardNumber is required")
    private String cardNumber;

    @NotBlank(message = "cardExpiry is required")
    private String cardExpiry;

    @NotBlank(message = "cardCvv is required")
    private String cardCvv;

    @NotBlank(message = "cardHolderName is required")
    private String cardHolderName;
}
