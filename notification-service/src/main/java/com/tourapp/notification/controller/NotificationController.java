package com.tourapp.notification.controller;

import com.tourapp.notification.model.Notification;
import com.tourapp.notification.repository.NotificationRepository;
import com.tourapp.notification.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @GetMapping("/my")
    public ResponseEntity<Map<String, Object>> getMyNotifications(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        List<Notification> items = notificationRepository.findTop30ByUserIdOrderByCreatedAtDesc(principal.getUserId());
        long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(principal.getUserId());
        return ResponseEntity.ok(Map.of("items", items, "unreadCount", unreadCount));
    }

    @PutMapping("/{id}/read")
    @Transactional
    public ResponseEntity<Notification> markAsRead(@PathVariable Long id, Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thông báo"));
        if (!n.getUserId().equals(principal.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền truy cập thông báo này");
        }
        n.setIsRead(true);
        return ResponseEntity.ok(notificationRepository.save(n));
    }

    @PutMapping("/read-all")
    @Transactional
    public ResponseEntity<Map<String, Object>> markAllAsRead(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalse(principal.getUserId());
        for (Notification n : unread) {
            n.setIsRead(true);
        }
        notificationRepository.saveAll(unread);
        return ResponseEntity.ok(Map.of("updated", unread.size()));
    }
}

