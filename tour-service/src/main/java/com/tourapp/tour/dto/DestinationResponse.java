package com.tourapp.tour.dto;

import java.time.LocalDateTime;

public class DestinationResponse {
    private Long id;
    private String name;
    private String description;
    private String imageUrl;
    private long tourCount;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public long getTourCount() { return tourCount; }
    public void setTourCount(long tourCount) { this.tourCount = tourCount; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

