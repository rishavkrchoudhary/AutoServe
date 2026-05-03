package com.autoserve.client;

import com.autoserve.dto.GarageResponse;
import com.autoserve.dto.ServiceOfferingResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "garage-service", fallback = GarageClientFallback.class)
public interface GarageClient {

    @GetMapping("/api/garages/internal/{id}")
    GarageResponse getGarage(@PathVariable("id") Long id);

    @GetMapping("/api/garages/services/{serviceId}")
    ServiceOfferingResponse getServiceOffering(@PathVariable("serviceId") Long serviceId);
}
