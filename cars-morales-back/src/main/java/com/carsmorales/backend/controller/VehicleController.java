package com.carsmorales.backend.controller;

import com.carsmorales.backend.model.Vehicle;
import com.carsmorales.backend.service.VehicleService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final VehicleService vehicleService;

    public VehicleController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    @GetMapping
    public ResponseEntity<List<Vehicle>> getAllVehicles() {
        return ResponseEntity.ok(vehicleService.getAllVehicles());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Vehicle>> getVehiclesByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(vehicleService.getVehiclesByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<Vehicle> createVehicle(@RequestBody Map<String, Object> payload) {
        String model = (String) payload.get("model");
        String plate = (String) payload.get("plate");
        String repairStatus = (String) payload.get("repairStatus");
        String quoteDetails = (String) payload.get("quoteDetails");
        String fcmToken = (String) payload.get("fcmToken");
        String ownerName = (String) payload.get("ownerName");

        Long userId = null;
        if (payload.get("userId") != null && !payload.get("userId").toString().trim().isEmpty()) {
            userId = Long.valueOf(payload.get("userId").toString());
        }

        Vehicle vehicle = Vehicle.builder()
                .model(model)
                .plate(plate)
                .repairStatus(repairStatus != null ? repairStatus : "En diagnóstico")
                .quoteDetails(quoteDetails)
                .fcmToken(fcmToken)
                .ownerName(ownerName)
                .build();

        Vehicle created = vehicleService.createVehicle(vehicle, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Vehicle> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        String repairStatus = payload.get("repairStatus");
        if (repairStatus == null || repairStatus.trim().isEmpty()) {
            repairStatus = payload.get("status");
        }
        Vehicle updated = vehicleService.updateRepairStatus(id, repairStatus);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{id}/quote")
    public ResponseEntity<Vehicle> updateQuote(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        String quoteDetails = payload.get("quoteDetails");
        Vehicle updated = vehicleService.updateQuoteDetails(id, quoteDetails);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/{id}/link-user")
    public ResponseEntity<Vehicle> linkUser(
            @PathVariable Long id,
            @RequestBody Map<String, Object> payload) {
        if (payload == null || payload.get("userId") == null) {
            throw new com.carsmorales.backend.exception.BadRequestException("userId es requerido");
        }
        Long userId = Long.valueOf(payload.get("userId").toString());
        Vehicle updated = vehicleService.linkUser(id, userId);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVehicle(@PathVariable Long id) {
        vehicleService.deleteVehicle(id);
        return ResponseEntity.noContent().build();
    }
}
