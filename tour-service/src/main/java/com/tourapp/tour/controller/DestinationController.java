package com.tourapp.tour.controller;

import com.tourapp.tour.dto.DestinationRequest;
import com.tourapp.tour.dto.DestinationResponse;
import com.tourapp.tour.service.DestinationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/destinations")
public class DestinationController {

    private final DestinationService destinationService;

    public DestinationController(DestinationService destinationService) {
        this.destinationService = destinationService;
    }

    @GetMapping
    public ResponseEntity<List<DestinationResponse>> getAll() {
        return ResponseEntity.ok(destinationService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DestinationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(destinationService.getById(id));
    }

    @PostMapping
    public ResponseEntity<DestinationResponse> create(@Valid @RequestBody DestinationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(destinationService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DestinationResponse> update(@PathVariable Long id,
                                                      @Valid @RequestBody DestinationRequest request) {
        return ResponseEntity.ok(destinationService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        destinationService.delete(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa điểm đến thành công"));
    }
}

