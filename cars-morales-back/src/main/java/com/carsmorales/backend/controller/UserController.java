package com.carsmorales.backend.controller;

import com.carsmorales.backend.exception.BadRequestException;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PutMapping("/{id}/fcm-token")
    public ResponseEntity<Map<String, String>> updateFcmToken(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Usuario no encontrado con ID: " + id));

        String token = payload != null ? payload.get("fcmToken") : null;
        user.setFcmToken(token);
        userRepository.save(user);

        return ResponseEntity.ok(Collections.singletonMap("message", "FCM token actualizado"));
    }
}
