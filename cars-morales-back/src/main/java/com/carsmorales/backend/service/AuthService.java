package com.carsmorales.backend.service;

import com.carsmorales.backend.exception.BadRequestException;
import com.carsmorales.backend.model.Role;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final Random random = new Random();

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(String name, String email, String rawPassword) {
        if (name == null || name.trim().isEmpty()) {
            throw new BadRequestException("El nombre es requerido.");
        }
        if (email == null || email.trim().isEmpty()) {
            throw new BadRequestException("El correo electrónico es requerido.");
        }
        if (rawPassword == null || rawPassword.trim().length() < 6) {
            throw new BadRequestException("La contraseña debe tener al menos 6 caracteres.");
        }

        if (userRepository.existsByEmail(email.trim().toLowerCase())) {
            throw new BadRequestException("El correo electrónico ya está registrado.");
        }

        String pin = generateUniquePin();

        User user = User.builder()
                .name(name.trim())
                .email(email.trim().toLowerCase())
                .password(passwordEncoder.encode(rawPassword.trim()))
                .role(Role.CLIENT) // Estrictamente CLIENT por defecto e inmutable
                .wearablePin(pin)
                .build();

        User savedUser = userRepository.save(user);
        logger.info("New CLIENT registered: {} (Email: {}, WearablePin: {})", name, email, pin);
        return savedUser;
    }

    public User login(String email, String rawPassword) {
        if (email == null || rawPassword == null) {
            throw new BadRequestException("Correo y contraseña son requeridos.");
        }

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new BadRequestException("Credenciales inválidas."));

        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new BadRequestException("Credenciales inválidas.");
        }

        return user;
    }

    /**
     * Login por PIN de 4 dígitos para el Wearable/Smartwatch.
     * Devuelve un Map con userId, name y email (DTO ligero).
     */
    public Map<String, Object> loginByPin(String pin) {
        if (pin == null || pin.trim().length() != 4) {
            throw new BadRequestException("El PIN debe ser de 4 dígitos.");
        }

        User user = userRepository.findByWearablePin(pin.trim())
                .orElseThrow(() -> new BadRequestException("PIN no encontrado. Verifica tu código."));

        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("userId", user.getId());
        dto.put("name", user.getName());
        dto.put("email", user.getEmail());
        return dto;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    /**
     * Genera un PIN de 4 dígitos único que no exista en la BD.
     * Reintenta hasta 100 veces para evitar colisiones.
     */
    private String generateUniquePin() {
        for (int i = 0; i < 100; i++) {
            String pin = String.format("%04d", random.nextInt(10000));
            if (!userRepository.existsByWearablePin(pin)) {
                return pin;
            }
        }
        throw new RuntimeException("No se pudo generar un PIN único después de 100 intentos.");
    }
}
