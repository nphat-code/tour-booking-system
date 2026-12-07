package com.tourapp.booking.event;

import com.tourapp.booking.config.RabbitMQConfig;
import com.tourapp.booking.model.Booking;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class BookingEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(BookingEventPublisher.class);
    private final RabbitTemplate rabbitTemplate;

    public BookingEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishCreated(Booking booking) {
        BookingEvent event = buildEvent(booking, "BOOKING_CREATED",
                "Đặt tour thành công (" + booking.getBookingCode() + ")",
                "Đơn đặt tour \"" + booking.getTourTitle() + "\" cho "
                        + (booking.getNumAdults() + booking.getNumChildren())
                        + " khách đã được tiếp nhận và đang chờ xác nhận.");
        send(RabbitMQConfig.ROUTING_BOOKING_CREATED, event);
    }

    public void publishStatusUpdated(Booking booking, String title, String message) {
        BookingEvent event = buildEvent(booking, "BOOKING_UPDATED", title, message);
        send(RabbitMQConfig.ROUTING_BOOKING_UPDATED, event);
    }

    private BookingEvent buildEvent(Booking b, String type, String title, String msg) {
        BookingEvent e = new BookingEvent();
        e.setEventType(type);
        e.setBookingCode(b.getBookingCode());
        e.setUserId(b.getUserId());
        e.setTourTitle(b.getTourTitle());
        e.setStatus(b.getStatus().name());
        e.setPaymentStatus(b.getPaymentStatus().name());
        e.setTotalPrice(b.getTotalPrice());
        e.setTitle(title);
        e.setMessage(msg);
        return e;
    }

    private void send(String routingKey, BookingEvent event) {
        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, routingKey, event);
            log.info("Published RabbitMQ event [{}] for booking {}", routingKey, event.getBookingCode());
        } catch (Exception ex) {
            log.warn("Could not publish RabbitMQ event [{}]: {}", routingKey, ex.getMessage());
        }
    }
}

