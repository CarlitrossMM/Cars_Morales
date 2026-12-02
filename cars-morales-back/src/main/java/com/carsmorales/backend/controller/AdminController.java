package com.carsmorales.backend.controller;

import com.carsmorales.backend.exception.BadRequestException;
import com.carsmorales.backend.model.AdminNotification;
import com.carsmorales.backend.model.Appointment;
import com.carsmorales.backend.model.Emergency;
import com.carsmorales.backend.model.Role;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.model.Vehicle;
import com.carsmorales.backend.repository.AdminNotificationRepository;
import com.carsmorales.backend.repository.AppointmentRepository;
import com.carsmorales.backend.repository.EmergencyRepository;
import com.carsmorales.backend.repository.UserRepository;
import com.carsmorales.backend.repository.VehicleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final AppointmentRepository appointmentRepository;
    private final EmergencyRepository emergencyRepository;
    private final AdminNotificationRepository adminNotificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final Random random = new Random();

    public AdminController(
            UserRepository userRepository,
            VehicleRepository vehicleRepository,
            AppointmentRepository appointmentRepository,
            EmergencyRepository emergencyRepository,
            AdminNotificationRepository adminNotificationRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.appointmentRepository = appointmentRepository;
        this.emergencyRepository = emergencyRepository;
        this.adminNotificationRepository = adminNotificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private void validateAdminRequester(Long requesterId) {
        if (requesterId != null) {
            User requester = userRepository.findById(requesterId)
                    .orElseThrow(() -> new BadRequestException("Administrador solicitante no encontrado."));
            if (requester.getRole() != Role.ADMIN) {
                throw new BadRequestException("Acceso denegado: se requiere rol ADMIN.");
            }
        }
    }

    private Role parseRole(String roleStr) {
        if (roleStr == null || roleStr.trim().isEmpty()) {
            return Role.CLIENT;
        }
        try {
            return Role.valueOf(roleStr.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Rol inválido: " + roleStr + ". Valores válidos: CLIENT, MECHANIC, ADMIN.");
        }
    }

    private String generateUniquePin() {
        for (int i = 0; i < 100; i++) {
            String pin = String.format("%04d", random.nextInt(10000));
            if (!userRepository.existsByWearablePin(pin)) {
                return pin;
            }
        }
        return null;
    }

    /* ─── CRUD de Usuarios y Roles ─── */

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers(@RequestParam(required = false) Long requesterId) {
        validateAdminRequester(requesterId);
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PostMapping("/users")
    public ResponseEntity<User> createUser(
            @RequestParam(required = false) Long requesterId,
            @RequestBody Map<String, String> payload) {
        validateAdminRequester(requesterId);

        String name = payload.get("name");
        String email = payload.get("email");
        String password = payload.get("password");
        Role role = parseRole(payload.get("role"));

        if (name == null || name.trim().isEmpty()) {
            throw new BadRequestException("El nombre es requerido.");
        }
        if (email == null || email.trim().isEmpty()) {
            throw new BadRequestException("El correo electrónico es requerido.");
        }
        if (password == null || password.trim().isEmpty()) {
            throw new BadRequestException("La contraseña es requerida.");
        }
        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("El correo electrónico ya está registrado.");
        }

        User newUser = User.builder()
                .name(name.trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(password))
                .role(role)
                .wearablePin(generateUniquePin())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(userRepository.save(newUser));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<User> updateUser(
            @PathVariable Long id,
            @RequestParam(required = false) Long requesterId,
            @RequestBody Map<String, String> payload) {
        validateAdminRequester(requesterId);

        User user = userRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Usuario no encontrado con ID: " + id));

        if (payload.containsKey("name") && payload.get("name") != null && !payload.get("name").trim().isEmpty()) {
            user.setName(payload.get("name").trim());
        }

        if (payload.containsKey("email") && payload.get("email") != null && !payload.get("email").trim().isEmpty()) {
            String newEmail = payload.get("email").trim().toLowerCase();
            if (!newEmail.equals(user.getEmail()) && userRepository.existsByEmail(newEmail)) {
                throw new BadRequestException("El correo ya está en uso por otro usuario.");
            }
            user.setEmail(newEmail);
        }

        if (payload.containsKey("role") && payload.get("role") != null && !payload.get("role").trim().isEmpty()) {
            Role newRole = parseRole(payload.get("role"));
            if (requesterId != null && requesterId.equals(id) && newRole != Role.ADMIN) {
                throw new BadRequestException("No puedes degradar tu propio rol de Administrador en sesión.");
            }
            user.setRole(newRole);
        }

        if (payload.containsKey("password") && payload.get("password") != null && !payload.get("password").isEmpty()) {
            user.setPassword(passwordEncoder.encode(payload.get("password")));
        }

        return ResponseEntity.ok(userRepository.save(user));
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<User> updateUserRole(
            @PathVariable Long id,
            @RequestParam(required = false) Long requesterId,
            @RequestBody Map<String, String> payload) {
        validateAdminRequester(requesterId);

        User user = userRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Usuario no encontrado con ID: " + id));
        Role newRole = parseRole(payload.get("role"));
        if (requesterId != null && requesterId.equals(id) && newRole != Role.ADMIN) {
            throw new BadRequestException("No puedes cambiar tu propio rol de Administrador en sesión.");
        }
        user.setRole(newRole);
        return ResponseEntity.ok(userRepository.save(user));
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long id,
            @RequestParam(required = false) Long requesterId,
            @RequestHeader(value = "X-Admin-Id", required = false) Long headerAdminId) {
        Long effectiveRequesterId = requesterId != null ? requesterId : headerAdminId;
        validateAdminRequester(effectiveRequesterId);

        if (effectiveRequesterId != null && effectiveRequesterId.equals(id)) {
            throw new BadRequestException("No puedes eliminar tu propia cuenta de Administrador en sesión.");
        }

        User user = userRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Usuario no encontrado con ID: " + id));

        // Desvincular relaciones antes de eliminar para preservar historial en taller sin violar FK
        List<Vehicle> vehicles = vehicleRepository.findByUserId(id);
        for (Vehicle v : vehicles) {
            if (v.getOwnerName() == null || v.getOwnerName().trim().isEmpty()) {
                v.setOwnerName(user.getName());
            }
            v.setUser(null);
        }
        if (!vehicles.isEmpty()) {
            vehicleRepository.saveAll(vehicles);
        }

        List<Appointment> appointments = appointmentRepository.findByUserIdOrderByDateAsc(id);
        for (Appointment a : appointments) {
            a.setUser(null);
        }
        if (!appointments.isEmpty()) {
            appointmentRepository.saveAll(appointments);
        }

        List<Emergency> emergencies = emergencyRepository.findByUserId(id);
        for (Emergency e : emergencies) {
            e.setUser(null);
        }
        if (!emergencies.isEmpty()) {
            emergencyRepository.saveAll(emergencies);
        }

        userRepository.delete(user);
        return ResponseEntity.noContent().build();
    }

    /* ─── Bandeja de Notificaciones para Administrador ─── */

    @GetMapping("/notifications")
    public ResponseEntity<List<AdminNotification>> getAdminNotifications() {
        return ResponseEntity.ok(adminNotificationRepository.findAllByOrderByCreatedAtDesc());
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<AdminNotification> markNotificationRead(@PathVariable Long id) {
        AdminNotification notification = adminNotificationRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Notificación no encontrada."));
        notification.setRead(true);
        return ResponseEntity.ok(adminNotificationRepository.save(notification));
    }

    @PutMapping("/notifications/read-all")
    public ResponseEntity<Map<String, String>> markAllRead() {
        List<AdminNotification> all = adminNotificationRepository.findAll();
        all.forEach(n -> n.setRead(true));
        adminNotificationRepository.saveAll(all);
        return ResponseEntity.ok(Map.of("message", "Todas las notificaciones marcadas como leídas."));
    }
}
