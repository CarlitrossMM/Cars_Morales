package com.carsmorales.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "admin_notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 60)
    private String type; // "ADMIN_VALIDATION_REQUIRED", "EMERGENCY"

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, length = 600)
    private String message;

    private Long vehicleId;

    @Column(length = 40)
    private String vehiclePlate;

    @Column(length = 120)
    private String vehicleModel;

    @Column(length = 150)
    private String triggeredBy;

    @Builder.Default
    @Column(name = "is_read", nullable = false)
    private Boolean read = false;

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
