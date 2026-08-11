package com.carsmorales.backend.controller;

import com.carsmorales.backend.model.Appointment;
import com.carsmorales.backend.service.AppointmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments() {
        return ResponseEntity.ok(appointmentService.getAllAppointments());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Appointment>> getAppointmentsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<Appointment> createAppointment(@RequestBody Map<String, Object> payload) {
        String clientName = (String) payload.get("clientName");
        String vehicleDetails = (String) payload.get("vehicleDetails");
        String dateStr = (String) payload.get("date");
        String issue = (String) payload.get("issue");
        String status = (String) payload.get("status");

        Long userId = null;
        if (payload.get("userId") != null) {
            userId = Long.valueOf(payload.get("userId").toString());
        }

        LocalDate date = dateStr != null ? LocalDate.parse(dateStr) : null;

        Appointment appointment = Appointment.builder()
                .clientName(clientName)
                .vehicleDetails(vehicleDetails)
                .date(date)
                .issue(issue)
                .status(status != null ? status : "PENDIENTE")
                .build();

        Appointment created = appointmentService.createAppointment(appointment, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Appointment> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        String status = payload.get("status");
        Appointment updated = appointmentService.updateAppointmentStatus(id, status);
        return ResponseEntity.ok(updated);
    }
}
