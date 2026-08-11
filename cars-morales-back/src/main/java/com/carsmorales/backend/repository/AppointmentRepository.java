package com.carsmorales.backend.repository;

import com.carsmorales.backend.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    long countByDate(LocalDate date);

    List<Appointment> findAllByOrderByDateAsc();

    List<Appointment> findByUserIdOrderByDateAsc(Long userId);
}
