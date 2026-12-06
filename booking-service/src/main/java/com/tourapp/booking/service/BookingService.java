package com.tourapp.booking.service;

import com.tourapp.booking.dto.*;
import com.tourapp.booking.model.Booking;
import com.tourapp.booking.model.BookingStatus;
import com.tourapp.booking.model.PaymentMethod;
import com.tourapp.booking.model.PaymentStatus;
import com.tourapp.booking.repository.BookingRepository;
import com.tourapp.booking.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RestTemplate restTemplate;

    @Value("${tour-service.url:http://localhost:8082}")
    private String tourServiceUrl;

    public BookingService(BookingRepository bookingRepository, RestTemplate restTemplate) {
        this.bookingRepository = bookingRepository;
        this.restTemplate = restTemplate;
    }

    public TourInfoDto fetchTourInfo(Long tourId) {
        String url = tourServiceUrl + "/api/tours/" + tourId;
        try {
            TourInfoDto tour = restTemplate.getForObject(url, TourInfoDto.class);
            if (tour == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + tourId);
            }
            return tour;
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tour với ID: " + tourId);
        } catch (ResourceAccessException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Không thể kết nối tới Tour Service để kiểm tra thông tin tour");
        }
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request, UserPrincipal principal) {
        TourInfoDto tour = fetchTourInfo(request.getTourId());

        if (Boolean.FALSE.equals(tour.getIsActive())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tour này hiện đang tạm ngừng mở bán");
        }

        int adults = request.getNumAdults() != null ? request.getNumAdults() : 1;
        int children = request.getNumChildren() != null ? request.getNumChildren() : 0;
        int requestedSeats = adults + children;

        int bookedSeats = bookingRepository.sumBookedSeatsByTourId(tour.getId());
        int maxParticipants = tour.getMaxParticipants() != null ? tour.getMaxParticipants() : 0;
        int remainingSeats = Math.max(0, maxParticipants - bookedSeats);

        if (requestedSeats > remainingSeats) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Tour chỉ còn " + remainingSeats + " chỗ trống (bạn đang đặt " + requestedSeats + " khách)");
        }

        BigDecimal adultPrice = tour.getPriceAdult() != null ? tour.getPriceAdult() : BigDecimal.ZERO;
        BigDecimal childPrice = tour.getPriceChild() != null ? tour.getPriceChild() : BigDecimal.ZERO;
        BigDecimal totalPrice = adultPrice.multiply(BigDecimal.valueOf(adults))
                .add(childPrice.multiply(BigDecimal.valueOf(children)));

        Booking booking = new Booking();
        booking.setBookingCode(generateBookingCode());
        booking.setUserId(principal.getUserId());
        booking.setTourId(tour.getId());
        booking.setTourTitle(tour.getTitle());
        booking.setTourStartDate(tour.getStartDate());
        booking.setTourThumbnailUrl(tour.getThumbnailUrl());
        booking.setNumAdults(adults);
        booking.setNumChildren(children);
        booking.setTotalPrice(totalPrice);
        booking.setContactName(request.getContactName().trim());
        booking.setContactPhone(request.getContactPhone().trim());
        booking.setContactEmail(request.getContactEmail() != null && !request.getContactEmail().isBlank()
                ? request.getContactEmail().trim()
                : principal.getEmail());
        booking.setSpecialRequest(request.getSpecialRequest());
        booking.setStatus(BookingStatus.PENDING);
        booking.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : PaymentMethod.CASH);
        booking.setPaymentStatus(PaymentStatus.UNPAID);

        return mapToResponse(bookingRepository.save(booking));
    }

    public List<BookingResponse> getMyBookings(UserPrincipal principal) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(principal.getUserId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse getMyBookingById(Long id, UserPrincipal principal) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt tour với ID: " + id));
        verifyOwnership(booking, principal);
        return mapToResponse(booking);
    }

    @Transactional
    public BookingResponse cancelMyBooking(Long id, UserPrincipal principal) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt tour với ID: " + id));
        verifyOwnership(booking, principal);

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn đặt tour này đã được hủy trước đó");
        }
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể hủy đơn đặt tour đã hoàn thành");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        if (booking.getPaymentStatus() == PaymentStatus.PAID) {
            booking.setPaymentStatus(PaymentStatus.REFUNDED);
        }
        return mapToResponse(bookingRepository.save(booking));
    }

    public Map<String, Object> getBookedSeats(Long tourId) {
        int booked = bookingRepository.sumBookedSeatsByTourId(tourId);
        return Map.of("tourId", tourId, "bookedSeats", booked);
    }

    public List<BookingResponse> getAllBookings(BookingStatus status) {
        List<Booking> bookings = (status != null)
                ? bookingRepository.findByStatusOrderByCreatedAtDesc(status)
                : bookingRepository.findAllByOrderByCreatedAtDesc();
        return bookings.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse updateBookingStatus(Long id, UpdateBookingStatusRequest request) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt tour với ID: " + id));

        if (request.getStatus() != null) {
            booking.setStatus(request.getStatus());
            if (request.getPaymentStatus() == null) {
                if (request.getStatus() == BookingStatus.COMPLETED && booking.getPaymentStatus() == PaymentStatus.UNPAID) {
                    booking.setPaymentStatus(PaymentStatus.PAID);
                } else if (request.getStatus() == BookingStatus.CANCELLED && booking.getPaymentStatus() == PaymentStatus.PAID) {
                    booking.setPaymentStatus(PaymentStatus.REFUNDED);
                }
            }
        }
        if (request.getPaymentStatus() != null) {
            booking.setPaymentStatus(request.getPaymentStatus());
        }

        return mapToResponse(bookingRepository.save(booking));
    }

    public StatsResponse getStats() {
        List<Booking> all = bookingRepository.findAll();

        BigDecimal totalRevenue = BigDecimal.ZERO;
        long pending = 0, confirmed = 0, completed = 0, cancelled = 0, totalPassengers = 0;

        Map<Long, List<Booking>> byTour = new HashMap<>();

        for (Booking b : all) {
            switch (b.getStatus()) {
                case PENDING -> pending++;
                case CONFIRMED -> {
                    confirmed++;
                    totalRevenue = totalRevenue.add(b.getTotalPrice());
                }
                case COMPLETED -> {
                    completed++;
                    totalRevenue = totalRevenue.add(b.getTotalPrice());
                }
                case CANCELLED -> cancelled++;
            }
            if (b.getStatus() != BookingStatus.CANCELLED) {
                totalPassengers += (b.getNumAdults() + b.getNumChildren());
                byTour.computeIfAbsent(b.getTourId(), k -> new ArrayList<>()).add(b);
            }
        }

        List<StatsResponse.TopTourDto> topTours = byTour.entrySet().stream()
                .map(entry -> {
                    List<Booking> list = entry.getValue();
                    String title = list.get(0).getTourTitle();
                    BigDecimal rev = list.stream()
                            .filter(b -> b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.COMPLETED)
                            .map(Booking::getTotalPrice)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    return new StatsResponse.TopTourDto(entry.getKey(), title, list.size(), rev);
                })
                .sorted(Comparator.comparing(StatsResponse.TopTourDto::getRevenue).reversed()
                        .thenComparing(Comparator.comparingLong(StatsResponse.TopTourDto::getBookingCount).reversed()))
                .limit(5)
                .collect(Collectors.toList());

        StatsResponse stats = new StatsResponse();
        stats.setTotalRevenue(totalRevenue);
        stats.setTotalBookings(all.size());
        stats.setPendingBookings(pending);
        stats.setConfirmedBookings(confirmed);
        stats.setCompletedBookings(completed);
        stats.setCancelledBookings(cancelled);
        stats.setTotalPassengers(totalPassengers);
        stats.setTopTours(topTours);
        return stats;
    }

    public List<MonthlyRevenueDto> getMonthlyStats(Integer year) {
        int targetYear = (year != null) ? year : LocalDate.now().getYear();
        List<Booking> all = bookingRepository.findAll();

        long[] counts = new long[13];
        BigDecimal[] revenues = new BigDecimal[13];
        Arrays.fill(revenues, BigDecimal.ZERO);

        for (Booking b : all) {
            if (b.getCreatedAt() != null && b.getCreatedAt().getYear() == targetYear
                    && (b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.COMPLETED)) {
                int m = b.getCreatedAt().getMonthValue();
                counts[m]++;
                revenues[m] = revenues[m].add(b.getTotalPrice());
            }
        }

        List<MonthlyRevenueDto> result = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            result.add(new MonthlyRevenueDto(m, "T" + m, counts[m], revenues[m]));
        }
        return result;
    }

    private void verifyOwnership(Booking booking, UserPrincipal principal) {
        boolean isAdmin = "ADMIN".equalsIgnoreCase(principal.getRole());
        if (!isAdmin && !booking.getUserId().equals(principal.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập đơn đặt tour này");
        }
    }

    private String generateBookingCode() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String prefix = "BK-" + datePart + "-";
        long seq = bookingRepository.countByBookingCodeStartingWith(prefix) + 1;
        return String.format("%s%03d", prefix, seq);
    }

    private BookingResponse mapToResponse(Booking b) {
        BookingResponse res = new BookingResponse();
        res.setId(b.getId());
        res.setBookingCode(b.getBookingCode());
        res.setUserId(b.getUserId());
        res.setTourId(b.getTourId());
        res.setTourTitle(b.getTourTitle());
        res.setTourStartDate(b.getTourStartDate());
        res.setTourThumbnailUrl(b.getTourThumbnailUrl());
        res.setNumAdults(b.getNumAdults());
        res.setNumChildren(b.getNumChildren());
        res.setTotalPrice(b.getTotalPrice());
        res.setContactName(b.getContactName());
        res.setContactPhone(b.getContactPhone());
        res.setContactEmail(b.getContactEmail());
        res.setSpecialRequest(b.getSpecialRequest());
        res.setStatus(b.getStatus());
        res.setPaymentMethod(b.getPaymentMethod());
        res.setPaymentStatus(b.getPaymentStatus());
        res.setCreatedAt(b.getCreatedAt());
        res.setUpdatedAt(b.getUpdatedAt());
        return res;
    }
}

