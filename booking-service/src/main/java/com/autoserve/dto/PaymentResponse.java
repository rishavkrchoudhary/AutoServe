package com.autoserve.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class PaymentResponse {
    private Long id;
    private Long bookingId;
    private Long customerId;
    private BigDecimal amount;
    private String status;        // SUCCESS | DECLINED | INSUFFICIENT_FUNDS | EXPIRED
    private String cardLast4;
    private String transactionId;
    private LocalDateTime paidAt;
}
