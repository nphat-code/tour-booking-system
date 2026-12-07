package com.tourapp.notification.event;

import com.tourapp.notification.config.RabbitMQConfig;
import com.tourapp.notification.model.Notification;
import com.tourapp.notification.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class BookingEventListener {

    private static final Logger log = LoggerFactory.getLogger(BookingEventListener.class);
    private final NotificationRepository notificationRepository;

    public BookingEventListener(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
    public void handleBookingEvent(BookingEvent event) {
        if (event == null || event.getUserId() == null) {
            return;
        }
        Notification n = new Notification();
        n.setUserId(event.getUserId());
        n.setTitle(event.getTitle() != null ? event.getTitle() : "Cập nhật đơn đặt tour");
        n.setMessage(event.getMessage() != null ? event.getMessage() : "Đơn " + event.getBookingCode() + " có cập nhật mới.");
        n.setType(event.getEventType() != null ? event.getEventType() : "BOOKING");
        n.setBookingCode(event.getBookingCode());
        n.setIsRead(false);

        notificationRepository.save(n);
        log.info("Saved async notification for user {} (booking {})", event.getUserId(), event.getBookingCode());
    }
}

