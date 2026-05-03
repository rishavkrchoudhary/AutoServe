package com.autoserve.client;

import com.autoserve.dto.GarageResponse;
import com.autoserve.dto.ServiceOfferingResponse;
import org.springframework.stereotype.Component;

@Component
public class GarageClientFallback implements GarageClient {

    @Override
    public GarageResponse getGarage(Long id) {
        throw new RuntimeException("Garage service is currently unavailable. Please try again later.");
    }

    @Override
    public ServiceOfferingResponse getServiceOffering(Long serviceId) {
        throw new RuntimeException("Garage service is currently unavailable. Please try again later.");
    }
}
