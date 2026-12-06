package com.tourapp.booking.dto;

import com.tourapp.booking.model.PaymentMethod;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class BookingRequest {

    @NotNull(message = "Tour ID không được để trống")
    private Long tourId;

    @NotNull(message = "Số lượng người lớn không được để trống")
    @Min(value = 1, message = "Phải có ít nhất 1 người lớn")
    private Integer numAdults = 1;

    @Min(value = 0, message = "Số lượng trẻ em không được âm")
    private Integer numChildren = 0;

    @NotBlank(message = "Tên người liên hệ không được để trống")
    private String contactName;

    @NotBlank(message = "Số điện thoại liên hệ không được để trống")
    private String contactPhone;

    @Email(message = "Email liên hệ không hợp lệ")
    private String contactEmail;

    private String specialRequest;

    private PaymentMethod paymentMethod = PaymentMethod.CASH;

    public Long getTourId() { return tourId; }
    public void setTourId(Long tourId) { this.tourId = tourId; }

    public Integer getNumAdults() { return numAdults; }
    public void setNumAdults(Integer numAdults) { this.numAdults = numAdults; }

    public Integer getNumChildren() { return numChildren; }
    public void setNumChildren(Integer numChildren) { this.numChildren = numChildren; }

    public String getContactName() { return contactName; }
    public void setContactName(String contactName) { this.contactName = contactName; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public String getSpecialRequest() { return specialRequest; }
    public void setSpecialRequest(String specialRequest) { this.specialRequest = specialRequest; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }
}

