package com.tourapp.tour.service;

import com.tourapp.tour.dto.TourImageDto;
import com.tourapp.tour.dto.TourRequest;
import com.tourapp.tour.dto.TourResponse;
import com.tourapp.tour.dto.TourScheduleDto;
import com.tourapp.tour.model.Destination;
import com.tourapp.tour.model.Tour;
import com.tourapp.tour.model.TourImage;
import com.tourapp.tour.model.TourSchedule;
import com.tourapp.tour.repository.DestinationRepository;
import com.tourapp.tour.repository.ReviewRepository;
import com.tourapp.tour.repository.TourRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TourService {

    private final TourRepository tourRepository;
    private final DestinationRepository destinationRepository;
    private final ReviewRepository reviewRepository;

    public TourService(TourRepository tourRepository,
                       DestinationRepository destinationRepository,
                       ReviewRepository reviewRepository) {
        this.tourRepository = tourRepository;
        this.destinationRepository = destinationRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public Page<TourResponse> searchTours(String keyword,
                                          Long destinationId,
                                          BigDecimal minPrice,
                                          BigDecimal maxPrice,
                                          Boolean activeOnly,
                                          int page,
                                          int size,
                                          String sortBy,
                                          String sortDir) {
        Specification<Tour> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (Boolean.TRUE.equals(activeOnly)) {
                predicates.add(cb.isTrue(root.get("isActive")));
            }
            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                Predicate byTitle = cb.like(cb.lower(root.get("title")), pattern);
                Predicate byDesc = cb.like(cb.lower(root.get("description")), pattern);
                Predicate byDest = cb.like(cb.lower(root.get("destination").get("name")), pattern);
                predicates.add(cb.or(byTitle, byDesc, byDest));
            }
            if (destinationId != null) {
                predicates.add(cb.equal(root.get("destination").get("id"), destinationId));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("priceAdult"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("priceAdult"), maxPrice));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        String validSortBy = switch (sortBy != null ? sortBy : "createdAt") {
            case "priceAdult", "startDate", "durationDays", "title", "id" -> sortBy;
            default -> "createdAt";
        };
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(direction, validSortBy));

        return tourRepository.findAll(spec, pageable).map(tour -> mapToResponse(tour, false));
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "tours", key = "#id")
    public TourResponse getTourById(Long id) {
        Tour tour = tourRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + id));
        return mapToResponse(tour, true);
    }

    @Transactional
    @CacheEvict(value = {"tours", "destinations"}, allEntries = true)
    public TourResponse createTour(TourRequest request) {
        validateDates(request);
        Destination destination = destinationRepository.findById(request.getDestinationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy điểm đến với ID: " + request.getDestinationId()));

        Tour tour = new Tour();
        applyRequestToTour(tour, request, destination);
        Tour saved = tourRepository.save(tour);
        return mapToResponse(saved, true);
    }

    @Transactional
    @CacheEvict(value = {"tours", "destinations"}, allEntries = true)
    public TourResponse updateTour(Long id, TourRequest request) {
        validateDates(request);
        Tour tour = tourRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + id));
        Destination destination = destinationRepository.findById(request.getDestinationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy điểm đến với ID: " + request.getDestinationId()));

        applyRequestToTour(tour, request, destination);
        Tour saved = tourRepository.save(tour);
        return mapToResponse(saved, true);
    }

    @Transactional
    @CacheEvict(value = {"tours", "destinations"}, allEntries = true)
    public void deleteTour(Long id) {
        if (!tourRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + id);
        }
        tourRepository.deleteById(id);
    }

    private void validateDates(TourRequest request) {
        if (request.getStartDate() != null && request.getEndDate() != null
                && request.getEndDate().isBefore(request.getStartDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày kết thúc phải sau hoặc bằng ngày khởi hành");
        }
    }

    private void applyRequestToTour(Tour tour, TourRequest request, Destination destination) {
        tour.setTitle(request.getTitle().trim());
        tour.setDescription(request.getDescription());
        tour.setDestination(destination);
        tour.setDurationDays(request.getDurationDays());
        tour.setMaxParticipants(request.getMaxParticipants());
        tour.setPriceAdult(request.getPriceAdult());
        tour.setPriceChild(request.getPriceChild() != null
                ? request.getPriceChild()
                : request.getPriceAdult().multiply(BigDecimal.valueOf(70)).divide(BigDecimal.valueOf(100)));
        tour.setThumbnailUrl(request.getThumbnailUrl());
        tour.setStartDate(request.getStartDate());
        tour.setEndDate(request.getEndDate());
        if (request.getIsActive() != null) {
            tour.setIsActive(request.getIsActive());
        } else if (tour.getIsActive() == null) {
            tour.setIsActive(true);
        }

        if (request.getImages() != null) {
            tour.getImages().clear();
            int idx = 0;
            for (TourImageDto imgDto : request.getImages()) {
                if (imgDto.getImageUrl() != null && !imgDto.getImageUrl().isBlank()) {
                    TourImage img = new TourImage();
                    img.setTour(tour);
                    img.setImageUrl(imgDto.getImageUrl().trim());
                    img.setCaption(imgDto.getCaption());
                    img.setSortOrder(imgDto.getSortOrder() != null ? imgDto.getSortOrder() : idx);
                    tour.getImages().add(img);
                    idx++;
                }
            }
        }

        if (request.getSchedules() != null) {
            tour.getSchedules().clear();
            int day = 1;
            for (TourScheduleDto schDto : request.getSchedules()) {
                TourSchedule sch = new TourSchedule();
                sch.setTour(tour);
                sch.setDayNumber(schDto.getDayNumber() != null ? schDto.getDayNumber() : day);
                sch.setTitle(schDto.getTitle());
                sch.setDescription(schDto.getDescription());
                tour.getSchedules().add(sch);
                day++;
            }
        }
    }

    private TourResponse mapToResponse(Tour tour, boolean includeDetails) {
        TourResponse res = new TourResponse();
        res.setId(tour.getId());
        res.setTitle(tour.getTitle());
        res.setDescription(tour.getDescription());
        if (tour.getDestination() != null) {
            res.setDestinationId(tour.getDestination().getId());
            res.setDestinationName(tour.getDestination().getName());
        }
        res.setDurationDays(tour.getDurationDays());
        res.setMaxParticipants(tour.getMaxParticipants());
        res.setPriceAdult(tour.getPriceAdult());
        res.setPriceChild(tour.getPriceChild());
        res.setThumbnailUrl(tour.getThumbnailUrl());
        res.setStartDate(tour.getStartDate());
        res.setEndDate(tour.getEndDate());
        res.setIsActive(tour.getIsActive());

        Double avg = reviewRepository.findAverageRatingByTourId(tour.getId());
        res.setAverageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        res.setReviewCount(reviewRepository.countByTourId(tour.getId()));
        res.setCreatedAt(tour.getCreatedAt());
        res.setUpdatedAt(tour.getUpdatedAt());

        if (includeDetails) {
            res.setImages(tour.getImages().stream().map(img -> {
                TourImageDto dto = new TourImageDto();
                dto.setId(img.getId());
                dto.setImageUrl(img.getImageUrl());
                dto.setCaption(img.getCaption());
                dto.setSortOrder(img.getSortOrder());
                return dto;
            }).collect(Collectors.toList()));

            res.setSchedules(tour.getSchedules().stream().map(sch -> {
                TourScheduleDto dto = new TourScheduleDto();
                dto.setId(sch.getId());
                dto.setDayNumber(sch.getDayNumber());
                dto.setTitle(sch.getTitle());
                dto.setDescription(sch.getDescription());
                return dto;
            }).collect(Collectors.toList()));
        }

        return res;
    }
}

