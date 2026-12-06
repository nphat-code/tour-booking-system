package com.tourapp.tour.controller;

import com.tourapp.tour.dto.TourRequest;
import com.tourapp.tour.dto.TourResponse;
import com.tourapp.tour.service.FileUploadService;
import com.tourapp.tour.service.TourService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/tours")
public class TourController {

    private final TourService tourService;
    private final FileUploadService fileUploadService;

    public TourController(TourService tourService, FileUploadService fileUploadService) {
        this.tourService = tourService;
        this.fileUploadService = fileUploadService;
    }

    @GetMapping
    public ResponseEntity<Page<TourResponse>> getTours(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long destinationId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "false") Boolean includeInactive,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        return ResponseEntity.ok(tourService.searchTours(
                keyword, destinationId, minPrice, maxPrice, !Boolean.TRUE.equals(includeInactive),
                page, size, sortBy, sortDir));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<TourResponse>> searchTours(
            @RequestParam(required = false) String keyword,
            @RequestParam(name = "dest", required = false) Long dest,
            @RequestParam(required = false) Long destinationId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Long resolvedDest = destinationId != null ? destinationId : dest;
        return ResponseEntity.ok(tourService.searchTours(
                keyword, resolvedDest, minPrice, maxPrice, true, page, size, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TourResponse> getTourById(@PathVariable Long id) {
        return ResponseEntity.ok(tourService.getTourById(id));
    }

    @PostMapping
    public ResponseEntity<TourResponse> createTour(@Valid @RequestBody TourRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tourService.createTour(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TourResponse> updateTour(@PathVariable Long id,
                                                   @Valid @RequestBody TourRequest request) {
        return ResponseEntity.ok(tourService.updateTour(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteTour(@PathVariable Long id) {
        tourService.deleteTour(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa tour thành công"));
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        String url = fileUploadService.storeImage(file);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("url", url));
    }
}

