package com.carsmorales.backend.controller;

import com.carsmorales.backend.model.User;
import com.carsmorales.backend.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<User> register(@RequestBody Map<String, String> payload) {
        String name = payload.get("name");
        String email = payload.get("email");
        String password = payload.get("password");

        User registered = authService.register(name, email, password);
        return ResponseEntity.status(HttpStatus.CREATED).body(registered);
    }

    @PostMapping("/login")
    public ResponseEntity<User> login(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");

        User loggedInUser = authService.login(email, password);
        return ResponseEntity.ok(loggedInUser);
    }

    /**
     * Wearable/Smartwatch login por PIN de 4 dígitos.
     * POST /api/auth/wearable/login  body: {"pin": "4921"}
     * Retorna: {userId, name, email}
     */
    @PostMapping("/wearable/login")
    public ResponseEntity<Map<String, Object>> wearableLogin(@RequestBody Map<String, String> payload) {
        String pin = payload.get("pin");
        Map<String, Object> result = authService.loginByPin(pin);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }
}
