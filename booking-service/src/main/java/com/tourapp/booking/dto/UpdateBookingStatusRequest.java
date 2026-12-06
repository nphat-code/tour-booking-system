package com.tourapp.booking.dto;

import com.tourapp.booking.model.BookingStatus;
import com.tourapp.booking.model.PaymentStatus;

public class UpdateBookingStatusRequest {
    private BookingStatus status;
    private PaymentStatus paymentStatus;

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }

    public PaymentStatus getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; }
}

