package com.tourapp.booking.client;

import com.tourapp.booking.dto.TourInfoDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "tour-service")
public interface TourClient {

    @GetMapping("/api/tours/{id}")
    TourInfoDto getTourById(@PathVariable("id") Long id);
}

