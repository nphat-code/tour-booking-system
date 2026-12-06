package com.tourapp.tour.service;

import com.tourapp.tour.dto.ReviewRequest;
import com.tourapp.tour.dto.ReviewResponse;
import com.tourapp.tour.model.Review;
import com.tourapp.tour.model.Tour;
import com.tourapp.tour.repository.ReviewRepository;
import com.tourapp.tour.repository.TourRepository;
import com.tourapp.tour.security.UserPrincipal;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final TourRepository tourRepository;

    public ReviewService(ReviewRepository reviewRepository, TourRepository tourRepository) {
        this.reviewRepository = reviewRepository;
        this.tourRepository = tourRepository;
    }

    public List<ReviewResponse> getReviewsByTour(Long tourId) {
        if (!tourRepository.existsById(tourId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + tourId);
        }
        return reviewRepository.findByTourIdOrderByCreatedAtDesc(tourId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    @CacheEvict(value = "tours", key = "#tourId")
    public ReviewResponse createReview(Long tourId, ReviewRequest request, UserPrincipal principal) {
        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + tourId));

        Review review = new Review();
        review.setTour(tour);
        review.setUserId(principal.getUserId());
        String displayName = (principal.getFullName() != null && !principal.getFullName().isBlank())
                ? principal.getFullName()
                : principal.getEmail();
        review.setReviewerName(displayName);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return mapToResponse(reviewRepository.save(review));
    }

    private ReviewResponse mapToResponse(Review review) {
        ReviewResponse res = new ReviewResponse();
        res.setId(review.getId());
        res.setTourId(review.getTour().getId());
        res.setUserId(review.getUserId());
        res.setReviewerName(review.getReviewerName());
        res.setRating(review.getRating());
        res.setComment(review.getComment());
        res.setCreatedAt(review.getCreatedAt());
        return res;
    }
}

