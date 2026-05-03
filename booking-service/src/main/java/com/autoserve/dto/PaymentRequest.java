package com.autoserve.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class PaymentRequest {
    private Long bookingId;
    private Long customerId;
    private BigDecimal amount;
    private String cardNumber;
    private String cardExpiry;
    private String cardCvv;
    private String cardHolderName;
}
