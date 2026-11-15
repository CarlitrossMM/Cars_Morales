package com.carsmorales.backend.repository;

import com.carsmorales.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByWearablePin(String wearablePin);

    boolean existsByWearablePin(String wearablePin);

    java.util.List<User> findByRole(com.carsmorales.backend.model.Role role);
}
