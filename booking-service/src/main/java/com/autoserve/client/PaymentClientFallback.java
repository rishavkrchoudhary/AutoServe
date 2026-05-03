package com.autoserve.client;

import com.autoserve.dto.PaymentRequest;
import com.autoserve.dto.PaymentResponse;
import org.springframework.stereotype.Component;

@Component
public class PaymentClientFallback implements PaymentClient {

    @Override
    public PaymentResponse processPayment(PaymentRequest request) {
        throw new RuntimeException("Payment service is currently unavailable. Please try again later.");
    }
}
