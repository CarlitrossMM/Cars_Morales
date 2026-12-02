package com.carsmorales.backend.repository;

import com.carsmorales.backend.model.Emergency;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmergencyRepository extends JpaRepository<Emergency, Long> {
    List<Emergency> findAllByOrderByTimestampDesc();
    List<Emergency> findByUserId(Long userId);
}
