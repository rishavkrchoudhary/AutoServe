package com.autoserve.repository;

import com.autoserve.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Customer: own bookings newest first
    List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    // Supplier: garage bookings newest first
    List<Booking> findByMechanicIdOrderByCreatedAtDesc(Long mechanicId);

    // Business Rule 1: duplicate slot check
    Optional<Booking> findByCustomerIdAndGarageIdAndScheduledDateAndScheduledTime(
            Long customerId, Long garageId, LocalDate date, LocalTime time);
}