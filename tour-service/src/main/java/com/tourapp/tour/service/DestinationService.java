package com.tourapp.tour.service;

import com.tourapp.tour.dto.DestinationRequest;
import com.tourapp.tour.dto.DestinationResponse;
import com.tourapp.tour.model.Destination;
import com.tourapp.tour.repository.DestinationRepository;
import com.tourapp.tour.repository.TourRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DestinationService {

    private final DestinationRepository destinationRepository;
    private final TourRepository tourRepository;

    public DestinationService(DestinationRepository destinationRepository, TourRepository tourRepository) {
        this.destinationRepository = destinationRepository;
        this.tourRepository = tourRepository;
    }

    @Cacheable(value = "destinations", key = "'all'")
    public List<DestinationResponse> getAll() {
        return destinationRepository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public DestinationResponse getById(Long id) {
        Destination dest = destinationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy điểm đến với ID: " + id));
        return mapToResponse(dest);
    }

    @Transactional
    @CacheEvict(value = "destinations", allEntries = true)
    public DestinationResponse create(DestinationRequest request) {
        if (destinationRepository.existsByNameIgnoreCase(request.getName().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Điểm đến đã tồn tại: " + request.getName());
        }
        Destination dest = new Destination();
        dest.setName(request.getName().trim());
        dest.setDescription(request.getDescription());
        dest.setImageUrl(request.getImageUrl());
        return mapToResponse(destinationRepository.save(dest));
    }

    @Transactional
    @CacheEvict(value = "destinations", allEntries = true)
    public DestinationResponse update(Long id, DestinationRequest request) {
        Destination dest = destinationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy điểm đến với ID: " + id));
        dest.setName(request.getName().trim());
        dest.setDescription(request.getDescription());
        dest.setImageUrl(request.getImageUrl());
        return mapToResponse(destinationRepository.save(dest));
    }

    @Transactional
    @CacheEvict(value = "destinations", allEntries = true)
    public void delete(Long id) {
        if (!destinationRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy điểm đến với ID: " + id);
        }
        long tourCount = tourRepository.countByDestinationId(id);
        if (tourCount > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không thể xóa điểm đến vì đang có " + tourCount + " tour thuộc điểm đến này");
        }
        destinationRepository.deleteById(id);
    }

    private DestinationResponse mapToResponse(Destination dest) {
        DestinationResponse res = new DestinationResponse();
        res.setId(dest.getId());
        res.setName(dest.getName());
        res.setDescription(dest.getDescription());
        res.setImageUrl(dest.getImageUrl());
        res.setTourCount(tourRepository.countByDestinationId(dest.getId()));
        res.setCreatedAt(dest.getCreatedAt());
        return res;
    }
}

