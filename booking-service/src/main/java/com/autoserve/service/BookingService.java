package com.autoserve.service;

import com.autoserve.client.GarageClient;
import com.autoserve.client.PaymentClient;
import com.autoserve.dto.*;
import com.autoserve.entity.Booking;
import com.autoserve.entity.BookingPart;
import com.autoserve.enums.BookingStatus;
import com.autoserve.enums.PaymentStatus;
import com.autoserve.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final GarageClient garageClient;
    private final PaymentClient paymentClient;

    // =========================================================================
    // CUSTOMER — Create Booking
    // =========================================================================
    @Transactional
    public BookingResponse createBooking(Long customerId, String customerName,
                                         CreateBookingRequest req) {

        // Feign call to garage-service — validate garage exists and is active
        GarageResponse garage;
        try {
            garage = garageClient.getGarage(req.getGarageId());
        } catch (Exception e) {
            throw new RuntimeException("Garage service unavailable: " + e.getMessage());
        }

        // Business Rule 7: only active (verified) garages can accept bookings
        if (!garage.isActive()) {
            throw new RuntimeException("This garage is not active and cannot accept bookings.");
        }

        // Feign call to garage-service — get service offering and validate it belongs to the garage
        ServiceOfferingResponse service;
        try {
            service = garageClient.getServiceOffering(req.getServiceOfferingId());
        } catch (Exception e) {
            throw new RuntimeException("Service offering not found: " + e.getMessage());
        }

        if (!service.getGarageId().equals(req.getGarageId())) {
            throw new RuntimeException("The selected service does not belong to the selected garage.");
        }

        // Business Rule 11: scheduled date must not be in the past
        if (req.getScheduledDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Scheduled date cannot be in the past.");
        }

        // Business Rule 1: no duplicate booking (same customer + garage + date + time)
        bookingRepository.findByCustomerIdAndGarageIdAndScheduledDateAndScheduledTime(
                customerId, req.getGarageId(), req.getScheduledDate(), req.getScheduledTime()
        ).ifPresent(b -> {
            throw new RuntimeException(
                    "You already have a booking at this garage for the same date and time slot.");
        });

        Booking booking = Booking.builder()
                .customerId(customerId)
                .customerName(customerName)
                .vehicleNumber(req.getVehicleNumber())
                .vehicleMake(req.getVehicleMake())
                .vehicleModel(req.getVehicleModel())
                .garageId(garage.getId())
                .garageName(garage.getGarageName())
                .mechanicId(garage.getMechanicId())
                .serviceOfferingId(service.getId())
                .serviceName(service.getServiceName())
                .scheduledDate(req.getScheduledDate())
                .scheduledTime(req.getScheduledTime())
                .problemDescription(req.getProblemDescription())
                .status(BookingStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .estimatedAmount(service.getBasePrice())   // base price from garage-service
                .build();

        return BookingResponse.from(bookingRepository.save(booking));
    }

    // =========================================================================
    // CUSTOMER — List own bookings
    // =========================================================================
    public List<BookingResponse> getMyBookings(Long customerId) {
        return bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream().map(BookingResponse::from).collect(Collectors.toList());
    }

    // =========================================================================
    // CUSTOMER / SUPPLIER / ADMIN — Get booking by id
    // =========================================================================
    public BookingResponse getBookingById(Long bookingId, Long userId, String role) {
        Booking booking = findOrThrow(bookingId);

        if ("ROLE_ADMIN".equals(role)) {
            return BookingResponse.from(booking);
        }
        if ("ROLE_SUPPLIER".equals(role)) {
            // Business Rule 8: mechanic can only see bookings in their garage
            if (!booking.getMechanicId().equals(userId)) {
                throw new RuntimeException("Access denied: booking belongs to a different garage.");
            }
            return BookingResponse.from(booking);
        }
        // CUSTOMER — Business Rule 9
        if (!booking.getCustomerId().equals(userId)) {
            throw new RuntimeException("Access denied: this is not your booking.");
        }
        return BookingResponse.from(booking);
    }

    // =========================================================================
    // CUSTOMER — Cancel booking (Business Rules 2, 3, 12)
    // =========================================================================
    @Transactional
    public BookingResponse cancelBooking(Long bookingId, Long customerId) {
        Booking booking = findOrThrow(bookingId);

        // Business Rule 9: only own booking
        if (!booking.getCustomerId().equals(customerId)) {
            throw new RuntimeException("Access denied: this is not your booking.");
        }

        // Business Rule 12: completed bookings cannot be cancelled
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException("Completed bookings cannot be cancelled.");
        }

        // Business Rule 2: only PENDING or CONFIRMED can be cancelled
        if (booking.getStatus() != BookingStatus.PENDING
                && booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new RuntimeException(
                    "Booking cannot be cancelled in its current status: " + booking.getStatus());
        }

        booking.setStatus(BookingStatus.CANCELLED);

        // Business Rule 3: if already paid → REFUNDED
        if (booking.getPaymentStatus() == PaymentStatus.PAID) {
            booking.setPaymentStatus(PaymentStatus.REFUNDED);
        }

        return BookingResponse.from(bookingRepository.save(booking));
    }

    // =========================================================================
    // CUSTOMER — Pay bill (Business Rule 6)
    // =========================================================================
    @Transactional
    public PaymentResponse payBill(Long bookingId, Long customerId, PayBillRequest req) {
        Booking booking = findOrThrow(bookingId);

        if (!booking.getCustomerId().equals(customerId)) {
            throw new RuntimeException("Access denied: this is not your booking.");
        }

        if (booking.getPaymentStatus() == PaymentStatus.PAID) {
            throw new RuntimeException("This booking has already been paid.");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Cannot pay for a cancelled booking.");
        }

        // Business Rule 6: amount = finalAmount if set, else estimatedAmount
        BigDecimal amount = (booking.getFinalAmount() != null)
                ? booking.getFinalAmount()
                : booking.getEstimatedAmount();

        PaymentRequest paymentRequest = PaymentRequest.builder()
                .bookingId(bookingId)
                .customerId(customerId)
                .amount(amount)
                .cardNumber(req.getCardNumber())
                .cardExpiry(req.getCardExpiry())
                .cardCvv(req.getCardCvv())
                .cardHolderName(req.getCardHolderName())
                .build();

        PaymentResponse response;
        try {
            response = paymentClient.processPayment(paymentRequest);
        } catch (Exception e) {
            throw new RuntimeException("Payment service unavailable: " + e.getMessage());
        }

        // Update paymentStatus only on SUCCESS
        if ("SUCCESS".equals(response.getStatus())) {
            booking.setPaymentStatus(PaymentStatus.PAID);
            bookingRepository.save(booking);
        }

        return response;
    }

    // =========================================================================
    // SUPPLIER — List bookings for own garage
    // =========================================================================
    public List<BookingResponse> getGarageBookings(Long mechanicId) {
        return bookingRepository.findByMechanicIdOrderByCreatedAtDesc(mechanicId)
                .stream().map(BookingResponse::from).collect(Collectors.toList());
    }

    // =========================================================================
    // SUPPLIER — Confirm booking (Business Rules 7, 8, 11)
    // =========================================================================
    @Transactional
    public BookingResponse confirmBooking(Long bookingId, Long mechanicId) {
        Booking booking = findOrThrow(bookingId);

        // Business Rule 8: only own garage
        if (!booking.getMechanicId().equals(mechanicId)) {
            throw new RuntimeException("Access denied: booking belongs to a different garage.");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Only PENDING bookings can be confirmed.");
        }

        // Business Rule 11: cannot confirm if scheduled date is in the past
        if (booking.getScheduledDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Cannot confirm a booking with a past scheduled date.");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        return BookingResponse.from(bookingRepository.save(booking));
    }

    // =========================================================================
    // SUPPLIER — Start work → IN_PROGRESS
    // =========================================================================
    @Transactional
    public BookingResponse startBooking(Long bookingId, Long mechanicId) {
        Booking booking = findOrThrow(bookingId);

        if (!booking.getMechanicId().equals(mechanicId)) {
            throw new RuntimeException("Access denied: booking belongs to a different garage.");
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new RuntimeException("Only CONFIRMED bookings can be started.");
        }

        booking.setStatus(BookingStatus.IN_PROGRESS);
        return BookingResponse.from(bookingRepository.save(booking));
    }

    // =========================================================================
    // SUPPLIER — Complete booking (Business Rule 5)
    // =========================================================================
    @Transactional
    public BookingResponse completeBooking(Long bookingId, Long mechanicId,
                                            CompleteBookingRequest req) {
        Booking booking = findOrThrow(bookingId);

        if (!booking.getMechanicId().equals(mechanicId)) {
            throw new RuntimeException("Access denied: booking belongs to a different garage.");
        }

        if (booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new RuntimeException("Only IN_PROGRESS bookings can be completed.");
        }

        // Business Rule 5: finalAmount >= total parts cost
        BigDecimal totalPartsCost = booking.getParts().stream()
                .map(BookingPart::getTotalCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (req.getFinalAmount().compareTo(totalPartsCost) < 0) {
            throw new RuntimeException(
                    "Final amount (" + req.getFinalAmount()
                    + ") cannot be less than total parts cost (" + totalPartsCost + ").");
        }

        booking.setFinalAmount(req.getFinalAmount());
        booking.setCompletionNotes(req.getCompletionNotes());
        booking.setStatus(BookingStatus.COMPLETED);
        return BookingResponse.from(bookingRepository.save(booking));
    }

    // =========================================================================
    // SUPPLIER — Add part to booking (Business Rule 4)
    // =========================================================================
    @Transactional
    public BookingResponse addPart(Long bookingId, Long mechanicId, AddPartRequest req) {
        Booking booking = findOrThrow(bookingId);

        if (!booking.getMechanicId().equals(mechanicId)) {
            throw new RuntimeException("Access denied: booking belongs to a different garage.");
        }

        // Business Rule 4: parts only when IN_PROGRESS or COMPLETED
        if (booking.getStatus() != BookingStatus.IN_PROGRESS
                && booking.getStatus() != BookingStatus.COMPLETED) {
            throw new RuntimeException(
                    "Parts can only be added when booking is IN_PROGRESS or COMPLETED.");
        }

        BigDecimal totalCost = req.getUnitCost()
                .multiply(BigDecimal.valueOf(req.getQuantity()));

        BookingPart part = BookingPart.builder()
                .booking(booking)
                .partName(req.getPartName())
                .partNumber(req.getPartNumber())
                .quantity(req.getQuantity())
                .unitCost(req.getUnitCost())
                .totalCost(totalCost)
                .build();

        booking.getParts().add(part);
        return BookingResponse.from(bookingRepository.save(booking));
    }

    // =========================================================================
    // SUPPLIER — Remove part from booking
    // =========================================================================
    @Transactional
    public BookingResponse removePart(Long bookingId, Long partId, Long mechanicId) {
        Booking booking = findOrThrow(bookingId);

        if (!booking.getMechanicId().equals(mechanicId)) {
            throw new RuntimeException("Access denied: booking belongs to a different garage.");
        }

        if (booking.getStatus() != BookingStatus.IN_PROGRESS
                && booking.getStatus() != BookingStatus.COMPLETED) {
            throw new RuntimeException(
                    "Parts can only be removed when booking is IN_PROGRESS or COMPLETED.");
        }

        boolean removed = booking.getParts().removeIf(p -> p.getId().equals(partId));
        if (!removed) {
            throw new RuntimeException("Part not found with id: " + partId);
        }

        return BookingResponse.from(bookingRepository.save(booking));
    }

    // =========================================================================
    // ADMIN — All bookings on platform
    // =========================================================================
    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAll()
                .stream().map(BookingResponse::from).collect(Collectors.toList());
    }

    // =========================================================================
    // Private helper
    // =========================================================================
    private Booking findOrThrow(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));
    }
}
