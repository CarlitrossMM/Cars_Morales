package com.carsmorales.backend.service;

import com.carsmorales.backend.model.Vehicle;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import com.google.firebase.messaging.AndroidConfig;
import com.google.firebase.messaging.AndroidNotification;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class FirebaseService {

    private static final Logger logger = LoggerFactory.getLogger(FirebaseService.class);
    private static final String FIREBASE_RTDB_BASE_URL = "https://carsmorales-d60f3-default-rtdb.firebaseio.com";

    private final FirebaseDatabase firebaseDatabase;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public FirebaseService(FirebaseDatabase firebaseDatabase) {
        this.firebaseDatabase = firebaseDatabase;
    }

    /**
     * Envía una notificación push FCM al token dado con canal cars_morales_status.
     */
    public void sendPushNotification(String token, String title, String body, String type, String status, String vehicleId) {
        if (token == null || token.trim().isEmpty()) {
            logger.warn("No FCM token provided. Skipping push notification.");
            return;
        }

        try {
            Message.Builder messageBuilder = Message.builder()
                    .setToken(token)
                    .setNotification(Notification.builder()
                            .setTitle(title)
                            .setBody(body)
                            .build())
                    .setAndroidConfig(AndroidConfig.builder()
                            .setPriority(AndroidConfig.Priority.HIGH)
                            .setNotification(AndroidNotification.builder()
                                    .setChannelId("cars_morales_status")
                                    .build())
                            .build());

            if (type != null) messageBuilder.putData("type", type);
            if (status != null) messageBuilder.putData("status", status);
            if (vehicleId != null) messageBuilder.putData("vehicleId", vehicleId);

            String response = FirebaseMessaging.getInstance().send(messageBuilder.build());
            logger.info("Successfully sent FCM push notification. Response ID: {}", response);
        } catch (Exception e) {
            logger.error("Failed to send Firebase Push Notification to token {}: {}", token, e.getMessage(), e);
        }
    }

    public void sendPushNotification(String token, String title, String body) {
        sendPushNotification(token, title, body, null, null, null);
    }

    /**
     * Escribe una notificación en Firebase Realtime Database para el Wearable/Smartwatch.
     * Ruta: /wearable_notifications/{targetKey}/{notificationId}
     * Usa Firebase RTDB REST API como vía principal confirmada (HTTP 200) y Admin SDK como respaldo.
     */
    public void writeWearableNotification(Long userId, Vehicle vehicle) {
        String targetKey = (userId != null) ? String.valueOf(userId) : "walkin";
        String notificationId = UUID.randomUUID().toString();

        Map<String, Object> payload = new HashMap<>();
        payload.put("vehicleId", vehicle.getId());
        payload.put("vehicleModel", vehicle.getModel());
        payload.put("plates", vehicle.getPlate());
        payload.put("title", "¡Vehículo Listo!");
        payload.put("message", "Tu vehículo con placas " + vehicle.getPlate() + " ya está listo para ser recogido.");
        // Mantener compatibilidad con APK Wearable que valida status == "Listo"
        payload.put("status", "Listo");
        payload.put("backendStatus", vehicle.getRepairStatus());
        payload.put("timestamp", System.currentTimeMillis());
        payload.put("read", false);

        boolean writtenViaRest = false;
        try {
            String jsonBody = objectMapper.writeValueAsString(payload);
            String targetUrl = FIREBASE_RTDB_BASE_URL + "/wearable_notifications/" + targetKey + "/" + notificationId + ".json";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(targetUrl))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .PUT(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                writtenViaRest = true;
                logger.info("Wearable notification written via RTDB REST to /wearable_notifications/{}/{} (HTTP {})",
                        targetKey, notificationId, response.statusCode());
            } else {
                logger.warn("RTDB REST write returned HTTP {}: {}", response.statusCode(), response.body());
            }
        } catch (Exception e) {
            logger.warn("RTDB REST write failed for targetKey {}: {}", targetKey, e.getMessage());
        }

        if (!writtenViaRest) {
            try {
                FirebaseDatabase db = (firebaseDatabase != null) ? firebaseDatabase : FirebaseDatabase.getInstance();
                if (db == null) {
                    logger.warn("FirebaseDatabase instance is null. Skipping Admin SDK fallback.");
                    return;
                }
                DatabaseReference ref = db.getReference("wearable_notifications/" + targetKey + "/" + notificationId);
                ref.setValueAsync(payload);
                logger.info("Wearable notification queued via Admin SDK at /wearable_notifications/{}/{}", targetKey, notificationId);
            } catch (Exception e) {
                logger.error("Failed Admin SDK RTDB write for targetKey {}: {}", targetKey, e.getMessage(), e);
            }
        }
    }
}
