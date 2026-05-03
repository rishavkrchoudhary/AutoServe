package com.autoserve.controller;

import com.autoserve.dto.*;
import com.autoserve.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    // =========================================================================
    // CUSTOMER: POST /api/bookings — Create booking
    // =========================================================================
    @PostMapping
    public ResponseEntity<?> createBooking(
            @RequestHeader(value = "X-User-Role",  defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",    defaultValue = "0") Long userId,
            @RequestHeader(value = "X-Username",   defaultValue = "") String username,
            @Valid @RequestBody CreateBookingRequest request) {

        if (!isCustomer(role)) return forbidden();

        try {
            BookingResponse response = bookingService.createBooking(userId, username, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return badRequest(e.getMessage());
        }
    }

    // =========================================================================
    // CUSTOMER: GET /api/bookings/my — Own bookings
    // =========================================================================
    @GetMapping("/my")
    public ResponseEntity<?> getMyBookings(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long userId) {

        if (!isCustomer(role)) return forbidden();

        List<BookingResponse> list = bookingService.getMyBookings(userId);
        return ResponseEntity.ok(list);
    }

    // =========================================================================
    // CUSTOMER / SUPPLIER / ADMIN: GET /api/bookings/{id} — Booking detail
    // =========================================================================
    @GetMapping("/{id}")
    public ResponseEntity<?> getBookingById(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long userId,
            @PathVariable Long id) {

        if (!isCustomer(role) && !isSupplier(role) && !isAdmin(role)) return forbidden();

        try {
            BookingResponse response = bookingService.getBookingById(id, userId, role);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(err(e.getMessage()));
        }
    }

    // =========================================================================
    // CUSTOMER: DELETE /api/bookings/{id} — Cancel booking
    // =========================================================================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelBooking(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long userId,
            @PathVariable Long id) {

        if (!isCustomer(role)) return forbidden();

        try {
            BookingResponse response = bookingService.cancelBooking(id, userId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return badRequest(e.getMessage());
        }
    }

    // =========================================================================
    // CUSTOMER: POST /api/bookings/{id}/pay — Pay the bill
    // =========================================================================
    @PostMapping("/{id}/pay")
    public ResponseEntity<?> payBill(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody PayBillRequest request) {

        if (!isCustomer(role)) return forbidden();

        try {
            PaymentResponse response = bookingService.payBill(id, userId, request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return badRequest(e.getMessage());
        }
    }

    // =========================================================================
    // SUPPLIER: GET /api/bookings/garage — All bookings for own garage
    // =========================================================================
    @GetMapping("/garage")
    public ResponseEntity<?> getGarageBookings(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long mechanicId) {

        if (!isSupplier(role)) return forbidden();

        List<BookingResponse> list = bookingService.getGarageBookings(mechanicId);
        return ResponseEntity.ok(list);
    }

    // =========================================================================
    // SUPPLIER: PUT /api/bookings/{id}/confirm — Confirm pending booking
    // =========================================================================
    @PutMapping("/{id}/confirm")
    public ResponseEntity<?> confirmBooking(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long mechanicId,
            @PathVariable Long id) {

        if (!isSupplier(role)) return forbidden();

        try {
            BookingResponse response = bookingService.confirmBooking(id, mechanicId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return badRequest(e.getMessage());
        }
    }

    // =========================================================================
    // SUPPLIER: PUT /api/bookings/{id}/start — Mark as IN_PROGRESS
    // =========================================================================
    @PutMapping("/{id}/start")
    public ResponseEntity<?> startBooking(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long mechanicId,
            @PathVariable Long id) {

        if (!isSupplier(role)) return forbidden();

        try {
            BookingResponse response = bookingService.startBooking(id, mechanicId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return badRequest(e.getMessage());
        }
    }

    // =========================================================================
    // SUPPLIER: PUT /api/bookings/{id}/complete — Complete + set final amount
    // =========================================================================
    @PutMapping("/{id}/complete")
    public ResponseEntity<?> completeBooking(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long mechanicId,
            @PathVariable Long id,
            @Valid @RequestBody CompleteBookingRequest request) {

        if (!isSupplier(role)) return forbidden();

        try {
            BookingResponse response = bookingService.completeBooking(id, mechanicId, request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return badRequest(e.getMessage());
        }
    }

    // =========================================================================
    // SUPPLIER: POST /api/bookings/{id}/parts — Add a part used
    // =========================================================================
    @PostMapping("/{id}/parts")
    public ResponseEntity<?> addPart(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long mechanicId,
            @PathVariable Long id,
            @Valid @RequestBody AddPartRequest request) {

        if (!isSupplier(role)) return forbidden();

        try {
            BookingResponse response = bookingService.addPart(id, mechanicId, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return badRequest(e.getMessage());
        }
    }

    // =========================================================================
    // SUPPLIER: DELETE /api/bookings/{id}/parts/{partId} — Remove a part
    // =========================================================================
    @DeleteMapping("/{id}/parts/{partId}")
    public ResponseEntity<?> removePart(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role,
            @RequestHeader(value = "X-User-Id",   defaultValue = "0") Long mechanicId,
            @PathVariable Long id,
            @PathVariable Long partId) {

        if (!isSupplier(role)) return forbidden();

        try {
            BookingResponse response = bookingService.removePart(id, partId, mechanicId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return badRequest(e.getMessage());
        }
    }

    // =========================================================================
    // ADMIN: GET /api/bookings/all — All bookings on platform
    // =========================================================================
    @GetMapping("/all")
    public ResponseEntity<?> getAllBookings(
            @RequestHeader(value = "X-User-Role", defaultValue = "") String role) {

        if (!isAdmin(role)) return forbidden();

        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    // =========================================================================
    // Helpers
    // =========================================================================
    private boolean isAdmin(String role)    { return "ROLE_ADMIN".equals(role); }
    private boolean isCustomer(String role) { return "ROLE_CUSTOMER".equals(role); }
    private boolean isSupplier(String role) { return "ROLE_SUPPLIER".equals(role); }

    private ResponseEntity<Map<String, String>> forbidden() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("error", "Access denied: insufficient role"));
    }

    private ResponseEntity<Map<String, String>> badRequest(String msg) {
        return ResponseEntity.badRequest().body(err(msg));
    }

    private Map<String, String> err(String msg) {
        return Map.of("error", msg);
    }
}
