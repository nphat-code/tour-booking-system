package com.tourapp.booking.repository;

import com.tourapp.booking.model.Booking;
import com.tourapp.booking.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Booking> findAllByOrderByCreatedAtDesc();

    List<Booking> findByStatusOrderByCreatedAtDesc(BookingStatus status);

    long countByBookingCodeStartingWith(String prefix);

    @Query("SELECT COALESCE(SUM(b.numAdults + b.numChildren), 0) FROM Booking b " +
           "WHERE b.tourId = :tourId AND b.status <> com.tourapp.booking.model.BookingStatus.CANCELLED")
    int sumBookedSeatsByTourId(@Param("tourId") Long tourId);
}

