package com.tourapp.tour.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class TourRequest {

    @NotBlank(message = "Tên tour không được để trống")
    @Size(max = 200, message = "Tên tour tối đa 200 ký tự")
    private String title;

    private String description;

    @NotNull(message = "Điểm đến không được để trống")
    private Long destinationId;

    @NotNull(message = "Số ngày không được để trống")
    @Min(value = 1, message = "Số ngày phải lớn hơn hoặc bằng 1")
    private Integer durationDays;

    @NotNull(message = "Số lượng khách tối đa không được để trống")
    @Min(value = 1, message = "Số lượng khách tối đa phải lớn hơn hoặc bằng 1")
    private Integer maxParticipants;

    @NotNull(message = "Giá người lớn không được để trống")
    @DecimalMin(value = "0", inclusive = false, message = "Giá người lớn phải lớn hơn 0")
    private BigDecimal priceAdult;

    @DecimalMin(value = "0", message = "Giá trẻ em không được âm")
    private BigDecimal priceChild;

    private String thumbnailUrl;

    @NotNull(message = "Ngày khởi hành không được để trống")
    private LocalDate startDate;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDate endDate;

    private Boolean isActive;

    private List<TourImageDto> images;

    private List<TourScheduleDto> schedules;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getDestinationId() { return destinationId; }
    public void setDestinationId(Long destinationId) { this.destinationId = destinationId; }

    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }

    public Integer getMaxParticipants() { return maxParticipants; }
    public void setMaxParticipants(Integer maxParticipants) { this.maxParticipants = maxParticipants; }

    public BigDecimal getPriceAdult() { return priceAdult; }
    public void setPriceAdult(BigDecimal priceAdult) { this.priceAdult = priceAdult; }

    public BigDecimal getPriceChild() { return priceChild; }
    public void setPriceChild(BigDecimal priceChild) { this.priceChild = priceChild; }

    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public List<TourImageDto> getImages() { return images; }
    public void setImages(List<TourImageDto> images) { this.images = images; }

    public List<TourScheduleDto> getSchedules() { return schedules; }
    public void setSchedules(List<TourScheduleDto> schedules) { this.schedules = schedules; }
}

