package com.carsmorales.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "vehicles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String model;

    @Column(nullable = false)
    private String plate;

    @Column(nullable = false)
    private String repairStatus; // "En diagnóstico", "Hojalatería", "Pintura", "Reparando", "PENDING_ADMIN_APPROVAL", "READY", "Listo"

    @Column(length = 2000)
    private String quoteDetails; // Cotización del vehículo (monto, concepto, repuestos, etc.)

    @Column(length = 1000)
    private String repairNotes; // Observaciones / notas técnicas de reparación del mecánico

    private LocalDateTime pendingApprovalAt;

    private LocalDateTime approvedAt;

    private String approvedBy;

    private String fcmToken;

    private String ownerName; // Para clientes de paso / sin cuenta web

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = true)
    private User user; // Opcional (puede ser nulo si el cliente no está registrado)
}
