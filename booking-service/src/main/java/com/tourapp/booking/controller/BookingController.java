package com.tourapp.booking.controller;

import com.tourapp.booking.dto.*;
import com.tourapp.booking.model.BookingStatus;
import com.tourapp.booking.security.UserPrincipal;
import com.tourapp.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(@Valid @RequestBody BookingRequest request,
                                                         Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createBooking(request, principal));
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getMyBookings(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(bookingService.getMyBookings(principal));
    }

    @GetMapping("/my/{id}")
    public ResponseEntity<BookingResponse> getMyBookingById(@PathVariable Long id,
                                                            Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(bookingService.getMyBookingById(id, principal));
    }

    @PutMapping("/my/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelMyBooking(@PathVariable Long id,
                                                           Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return ResponseEntity.ok(bookingService.cancelMyBooking(id, principal));
    }

    @GetMapping("/tour/{tourId}/booked-seats")
    public ResponseEntity<Map<String, Object>> getBookedSeats(@PathVariable Long tourId) {
        return ResponseEntity.ok(bookingService.getBookedSeats(tourId));
    }

    @GetMapping
    public ResponseEntity<List<BookingResponse>> getAllBookings(
            @RequestParam(required = false) BookingStatus status) {
        return ResponseEntity.ok(bookingService.getAllBookings(status));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<BookingResponse> updateStatus(@PathVariable Long id,
                                                        @RequestBody UpdateBookingStatusRequest request) {
        return ResponseEntity.ok(bookingService.updateBookingStatus(id, request));
    }

    @GetMapping("/stats")
    public ResponseEntity<StatsResponse> getStats() {
        return ResponseEntity.ok(bookingService.getStats());
    }

    @GetMapping("/stats/monthly")
    public ResponseEntity<List<MonthlyRevenueDto>> getMonthlyStats(
            @RequestParam(required = false) Integer year) {
        return ResponseEntity.ok(bookingService.getMonthlyStats(year));
    }
}

