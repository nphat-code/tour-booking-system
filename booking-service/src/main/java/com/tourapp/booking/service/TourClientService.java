package com.tourapp.booking.service;

import com.tourapp.booking.client.TourClient;
import com.tourapp.booking.dto.TourInfoDto;
import feign.FeignException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TourClientService {

    private static final Logger log = LoggerFactory.getLogger(TourClientService.class);
    private final TourClient tourClient;

    public TourClientService(TourClient tourClient) {
        this.tourClient = tourClient;
    }

    @CircuitBreaker(name = "tourService", fallbackMethod = "tourFallback")
    public TourInfoDto getTourInfo(Long tourId) {
        try {
            TourInfoDto tour = tourClient.getTourById(tourId);
            if (tour == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + tourId);
            }
            return tour;
        } catch (FeignException.NotFound ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + tourId);
        }
    }

    @SuppressWarnings("unused")
    public TourInfoDto tourFallback(Long tourId, Throwable ex) {
        if (ex instanceof ResponseStatusException rse) {
            throw rse;
        }
        log.error("CircuitBreaker fallback for tour-service (tourId={}): {}", tourId, ex.getMessage());
        throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Dịch vụ Tour tạm thời gián đoạn (Circuit Breaker đã kích hoạt), vui lòng thử lại sau ít phút");
    }
}

