package com.tourapp.tour.controller;

import com.tourapp.tour.dto.ReviewRequest;
import com.tourapp.tour.dto.ReviewResponse;
import com.tourapp.tour.security.UserPrincipal;
import com.tourapp.tour.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tours/{tourId}/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    public ResponseEntity<List<ReviewResponse>> getReviews(@PathVariable Long tourId) {
        return ResponseEntity.ok(reviewService.getReviewsByTour(tourId));
    }

    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(@PathVariable Long tourId,
                                                       @Valid @RequestBody ReviewRequest request,
                                                       Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.createReview(tourId, request, principal));
    }
}

