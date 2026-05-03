package com.autoserve.dto;

import com.autoserve.entity.Booking;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
public class BookingResponse {

    private Long id;
    private Long customerId;
    private String customerName;
    private String vehicleNumber;
    private String vehicleMake;
    private String vehicleModel;
    private Long garageId;
    private String garageName;
    private Long mechanicId;
    private Long serviceOfferingId;
    private String serviceName;
    private LocalDate scheduledDate;
    private LocalTime scheduledTime;
    private String problemDescription;
    private String status;
    private String paymentStatus;
    private BigDecimal estimatedAmount;
    private BigDecimal finalAmount;
    private String completionNotes;
    private LocalDateTime createdAt;
    private List<BookingPartResponse> parts;

    public static BookingResponse from(Booking b) {
        BookingResponse r = new BookingResponse();
        r.setId(b.getId());
        r.setCustomerId(b.getCustomerId());
        r.setCustomerName(b.getCustomerName());
        r.setVehicleNumber(b.getVehicleNumber());
        r.setVehicleMake(b.getVehicleMake());
        r.setVehicleModel(b.getVehicleModel());
        r.setGarageId(b.getGarageId());
        r.setGarageName(b.getGarageName());
        r.setMechanicId(b.getMechanicId());
        r.setServiceOfferingId(b.getServiceOfferingId());
        r.setServiceName(b.getServiceName());
        r.setScheduledDate(b.getScheduledDate());
        r.setScheduledTime(b.getScheduledTime());
        r.setProblemDescription(b.getProblemDescription());
        r.setStatus(b.getStatus().name());
        r.setPaymentStatus(b.getPaymentStatus().name());
        r.setEstimatedAmount(b.getEstimatedAmount());
        r.setFinalAmount(b.getFinalAmount());
        r.setCompletionNotes(b.getCompletionNotes());
        r.setCreatedAt(b.getCreatedAt());
        r.setParts(b.getParts().stream()
                .map(BookingPartResponse::from)
                .collect(Collectors.toList()));
        return r;
    }
}
