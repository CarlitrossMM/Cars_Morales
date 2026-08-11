package com.carsmorales.backend.service;

import com.carsmorales.backend.exception.BadRequestException;
import com.carsmorales.backend.model.Appointment;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.repository.AppointmentRepository;
import com.carsmorales.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;

    public AppointmentService(AppointmentRepository appointmentRepository, UserRepository userRepository) {
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
    }

    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAllByOrderByDateAsc();
    }

    public List<Appointment> getAppointmentsByUserId(Long userId) {
        return appointmentRepository.findByUserIdOrderByDateAsc(userId);
    }

    public Appointment createAppointment(Appointment appointment, Long userId) {
        if (appointment.getDate() == null) {
            throw new BadRequestException("La fecha de la cita es obligatoria.");
        }

        // 1. Validar estrictamente que la fecha de la cita no sea en el pasado
        if (appointment.getDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("No es posible agendar citas en fechas pasadas.");
        }

        // 2. Validar máximo 2 citas por día haciendo countByDate
        long existingCount = appointmentRepository.countByDate(appointment.getDate());
        if (existingCount >= 2) {
            throw new BadRequestException("No hay disponibilidad para este día");
        }

        if (appointment.getStatus() == null || appointment.getStatus().isEmpty()) {
            appointment.setStatus("PENDIENTE");
        }

        if (userId != null) {
            User user = userRepository.findById(userId).orElse(null);
            appointment.setUser(user);
        }

        return appointmentRepository.save(appointment);
    }

    public Appointment updateAppointmentStatus(Long id, String status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Cita no encontrada con ID: " + id));
        appointment.setStatus(status);
        return appointmentRepository.save(appointment);
    }
}
