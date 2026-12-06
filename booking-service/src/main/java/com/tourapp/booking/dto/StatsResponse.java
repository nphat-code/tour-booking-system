package com.tourapp.booking.dto;

import java.math.BigDecimal;
import java.util.List;

public class StatsResponse {
    private BigDecimal totalRevenue;
    private long totalBookings;
    private long pendingBookings;
    private long confirmedBookings;
    private long completedBookings;
    private long cancelledBookings;
    private long totalPassengers;
    private List<TopTourDto> topTours;

    public static class TopTourDto {
        private Long tourId;
        private String tourTitle;
        private long bookingCount;
        private BigDecimal revenue;

        public TopTourDto(Long tourId, String tourTitle, long bookingCount, BigDecimal revenue) {
            this.tourId = tourId;
            this.tourTitle = tourTitle;
            this.bookingCount = bookingCount;
            this.revenue = revenue;
        }

        public Long getTourId() { return tourId; }
        public String getTourTitle() { return tourTitle; }
        public long getBookingCount() { return bookingCount; }
        public BigDecimal getRevenue() { return revenue; }
    }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public long getTotalBookings() { return totalBookings; }
    public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }

    public long getPendingBookings() { return pendingBookings; }
    public void setPendingBookings(long pendingBookings) { this.pendingBookings = pendingBookings; }

    public long getConfirmedBookings() { return confirmedBookings; }
    public void setConfirmedBookings(long confirmedBookings) { this.confirmedBookings = confirmedBookings; }

    public long getCompletedBookings() { return completedBookings; }
    public void setCompletedBookings(long completedBookings) { this.completedBookings = completedBookings; }

    public long getCancelledBookings() { return cancelledBookings; }
    public void setCancelledBookings(long cancelledBookings) { this.cancelledBookings = cancelledBookings; }

    public long getTotalPassengers() { return totalPassengers; }
    public void setTotalPassengers(long totalPassengers) { this.totalPassengers = totalPassengers; }

    public List<TopTourDto> getTopTours() { return topTours; }
    public void setTopTours(List<TopTourDto> topTours) { this.topTours = topTours; }
}

