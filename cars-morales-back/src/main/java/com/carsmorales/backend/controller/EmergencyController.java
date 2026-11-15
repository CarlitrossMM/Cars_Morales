package com.carsmorales.backend.controller;

import com.carsmorales.backend.model.Emergency;
import com.carsmorales.backend.service.EmergencyService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/assistance")
public class EmergencyController {

    private final EmergencyService emergencyService;

    public EmergencyController(EmergencyService emergencyService) {
        this.emergencyService = emergencyService;
    }

    @PostMapping("/dispatch")
    public ResponseEntity<Map<String, Object>> dispatch(@RequestBody Map<String, Object> payload) {
        Long userId = null;
        if (payload.get("userId") != null && !payload.get("userId").toString().trim().isEmpty()) {
            userId = Long.valueOf(payload.get("userId").toString());
        }

        Double latitude = payload.get("latitude") != null ? Double.valueOf(payload.get("latitude").toString()) : 0.0;
        Double longitude = payload.get("longitude") != null ? Double.valueOf(payload.get("longitude").toString()) : 0.0;
        Double altitude = payload.get("altitude") != null ? Double.valueOf(payload.get("altitude").toString()) : null;
        Double accuracy = payload.get("accuracy") != null ? Double.valueOf(payload.get("accuracy").toString()) : null;
        String serviceType = payload.get("serviceType") != null ? payload.get("serviceType").toString() : "EMERGENCIA_ASISTENCIA_VIAL";

        Emergency emergency = emergencyService.dispatchEmergency(userId, latitude, longitude, altitude, accuracy, serviceType);

        Map<String, Object> response = new HashMap<>();
        response.put("id", emergency.getId());
        response.put("status", emergency.getStatus());
        response.put("message", "Solicitud de asistencia recibida con éxito. Un técnico se pondrá en contacto.");
        response.put("timestamp", emergency.getTimestamp().toString());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/emergencies")
    public ResponseEntity<List<Map<String, Object>>> getEmergencies() {
        List<Emergency> emergencies = emergencyService.getAllEmergencies();
        List<Map<String, Object>> result = new ArrayList<>();

        for (Emergency e : emergencies) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", e.getId());
            item.put("userId", e.getUser() != null ? e.getUser().getId() : null);
            item.put("userName", e.getUser() != null ? e.getUser().getName() : "Sin asignar");
            item.put("latitude", e.getLatitude());
            item.put("longitude", e.getLongitude());
            item.put("timestamp", e.getTimestamp().toString());
            item.put("status", e.getStatus());
            item.put("serviceType", e.getServiceType());
            item.put("mapsUrl", "https://maps.google.com/?q=" + e.getLatitude() + "," + e.getLongitude());
            result.add(item);
        }

        return ResponseEntity.ok(result);
    }
}
