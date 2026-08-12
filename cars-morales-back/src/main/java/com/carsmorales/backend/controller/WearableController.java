package com.carsmorales.backend.controller;

import com.carsmorales.backend.model.Vehicle;
import com.carsmorales.backend.service.VehicleService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * WearableController — Endpoints ligeros para la app del Smartwatch / Wearable.
 * Devuelve DTOs simplificados (sin relaciones JPA pesadas) para bajo consumo de datos.
 */
@RestController
@RequestMapping("/api/wearable")
public class WearableController {

    private final VehicleService vehicleService;

    public WearableController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    /**
     * GET /api/wearable/vehicles/{userId}
     * Devuelve la lista de vehículos del cliente con los campos esenciales para el wearable.
     */
    @GetMapping("/vehicles/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getVehiclesByUser(@PathVariable Long userId) {
        List<Vehicle> vehicles = vehicleService.getVehiclesByUserId(userId);

        List<Map<String, Object>> response = vehicles.stream().map(v -> {
            Map<String, Object> dto = new LinkedHashMap<>();
            dto.put("id", v.getId());
            dto.put("model", v.getModel());
            dto.put("plate", v.getPlate());
            dto.put("status", v.getRepairStatus());
            dto.put("quoteDetails", v.getQuoteDetails());
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }
}
