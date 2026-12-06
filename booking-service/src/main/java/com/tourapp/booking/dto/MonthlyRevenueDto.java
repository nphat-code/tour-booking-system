package com.tourapp.booking.dto;

import java.math.BigDecimal;

public class MonthlyRevenueDto {
    private int month;
    private String label;
    private long bookingCount;
    private BigDecimal revenue;

    public MonthlyRevenueDto(int month, String label, long bookingCount, BigDecimal revenue) {
        this.month = month;
        this.label = label;
        this.bookingCount = bookingCount;
        this.revenue = revenue;
    }

    public int getMonth() { return month; }
    public String getLabel() { return label; }
    public long getBookingCount() { return bookingCount; }
    public BigDecimal getRevenue() { return revenue; }
}

