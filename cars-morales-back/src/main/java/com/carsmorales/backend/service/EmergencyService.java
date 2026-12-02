package com.carsmorales.backend.service;

import com.carsmorales.backend.model.AdminNotification;
import com.carsmorales.backend.model.Emergency;
import com.carsmorales.backend.model.Role;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.repository.AdminNotificationRepository;
import com.carsmorales.backend.repository.EmergencyRepository;
import com.carsmorales.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class EmergencyService {

    private static final Logger logger = LoggerFactory.getLogger(EmergencyService.class);

    private final EmergencyRepository emergencyRepository;
    private final UserRepository userRepository;
    private final FirebaseService firebaseService;
    private final AdminNotificationRepository adminNotificationRepository;

    public EmergencyService(
            EmergencyRepository emergencyRepository,
            UserRepository userRepository,
            FirebaseService firebaseService,
            AdminNotificationRepository adminNotificationRepository) {
        this.emergencyRepository = emergencyRepository;
        this.userRepository = userRepository;
        this.firebaseService = firebaseService;
        this.adminNotificationRepository = adminNotificationRepository;
    }

    public Emergency dispatchEmergency(Long userId, Double latitude, Double longitude, Double altitude, Double accuracy, String serviceType) {
        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId).orElse(null);
        }

        Emergency emergency = Emergency.builder()
                .user(user)
                .latitude(latitude)
                .longitude(longitude)
                .altitude(altitude)
                .accuracy(accuracy)
                .timestamp(LocalDateTime.now())
                .status("RECEIVED")
                .serviceType(serviceType != null ? serviceType : "EMERGENCIA_ASISTENCIA_VIAL")
                .build();

        Emergency saved = emergencyRepository.save(emergency);
        logger.info("Emergency dispatched ID: {} for user: {}", saved.getId(), user != null ? user.getEmail() : "ANONYMOUS");

        // Push FCM a administradores (T-05.B5)
        notifyAdmins(saved);

        return saved;
    }

    public List<Emergency> getAllEmergencies() {
        return emergencyRepository.findAllByOrderByTimestampDesc();
    }

    private void notifyAdmins(Emergency emergency) {
        try {
            List<User> admins = userRepository.findByRole(Role.ADMIN);
            String userName = emergency.getUser() != null ? emergency.getUser().getName() : "Cliente";
            String title = "🚨 ¡Solicitud de Auxilio Vial!";
            String body = "Usuario " + userName + " requiere asistencia en coords: " + emergency.getLatitude() + ", " + emergency.getLongitude();

            adminNotificationRepository.save(AdminNotification.builder()
                    .type("EMERGENCY")
                    .title(title)
                    .message(body)
                    .triggeredBy(userName)
                    .read(false)
                    .createdAt(LocalDateTime.now())
                    .build());

            for (User admin : admins) {
                if (admin.getFcmToken() != null && !admin.getFcmToken().trim().isEmpty()) {
                    firebaseService.sendPushNotification(
                            admin.getFcmToken(),
                            title,
                            body,
                            "EMERGENCY",
                            emergency.getStatus(),
                            String.valueOf(emergency.getId())
                    );
                }
            }
        } catch (Exception e) {
            logger.error("Error al notificar push a administradores de emergencia: {}", e.getMessage(), e);
        }
    }
}
