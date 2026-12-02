package com.carsmorales.backend.controller;

import com.carsmorales.backend.exception.BadRequestException;
import com.carsmorales.backend.model.Vehicle;
import com.carsmorales.backend.model.VehicleEvidence;
import com.carsmorales.backend.repository.VehicleEvidenceRepository;
import com.carsmorales.backend.repository.VehicleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api")
public class EvidenceController {

    private final VehicleEvidenceRepository vehicleEvidenceRepository;
    private final VehicleRepository vehicleRepository;

    public EvidenceController(VehicleEvidenceRepository vehicleEvidenceRepository, VehicleRepository vehicleRepository) {
        this.vehicleEvidenceRepository = vehicleEvidenceRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @PostMapping(value = {"/vehicles/{id}/evidence", "/vehicles/{id}/evidences"}, consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadEvidenceMultipart(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "tipo", defaultValue = "REPARACION") String tipo,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "uploadedBy", required = false) String uploadedBy) {
        if (file.isEmpty()) {
            throw new BadRequestException("El archivo de imagen no puede estar vacío.");
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new BadRequestException("El archivo supera el límite de 5 MB.");
        }

        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Vehículo no encontrado con ID: " + id));

        try {
            VehicleEvidence evidence = VehicleEvidence.builder()
                    .vehicle(vehicle)
                    .tipo(tipo != null && !tipo.trim().isEmpty() ? tipo.trim() : "REPARACION")
                    .description(description)
                    .uploadedBy(uploadedBy)
                    .imageData(file.getBytes())
                    .contentType(file.getContentType() != null ? file.getContentType() : "image/jpeg")
                    .sizeBytes(file.getSize())
                    .uploadedAt(LocalDateTime.now())
                    .build();

            VehicleEvidence saved = vehicleEvidenceRepository.save(evidence);
            return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
        } catch (Exception e) {
            throw new BadRequestException("Error al procesar archivo de evidencia: " + e.getMessage());
        }
    }

    @PostMapping(value = {"/vehicles/{id}/evidence", "/vehicles/{id}/evidences"}, consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> uploadEvidenceBase64(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        String base64 = payload != null ? (payload.get("imageBase64") != null ? payload.get("imageBase64") : payload.get("imageData")) : null;
        if (base64 == null || base64.trim().isEmpty()) {
            throw new BadRequestException("La imagen en Base64 es requerida.");
        }

        String contentType = payload.getOrDefault("contentType", "image/jpeg");
        String cleanBase64 = base64;
        if (base64.contains(",")) {
            String[] parts = base64.split(",", 2);
            if (parts[0].contains("data:") && parts[0].contains(";")) {
                contentType = parts[0].substring(5, parts[0].indexOf(";"));
            }
            cleanBase64 = parts[1];
        }

        byte[] bytes;
        try {
            bytes = Base64.getDecoder().decode(cleanBase64.trim());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Formato Base64 inválido.");
        }

        if (bytes.length > 5 * 1024 * 1024) {
            throw new BadRequestException("El archivo supera el límite de 5 MB.");
        }

        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Vehículo no encontrado con ID: " + id));

        VehicleEvidence evidence = VehicleEvidence.builder()
                .vehicle(vehicle)
                .tipo(payload.getOrDefault("tipo", "REPARACION"))
                .description(payload.get("description"))
                .uploadedBy(payload.get("uploadedBy"))
                .imageData(bytes)
                .contentType(contentType)
                .sizeBytes((long) bytes.length)
                .uploadedAt(LocalDateTime.now())
                .build();

        VehicleEvidence saved = vehicleEvidenceRepository.save(evidence);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    @GetMapping({"/vehicles/{id}/evidence", "/vehicles/{id}/evidences"})
    public ResponseEntity<List<Map<String, Object>>> getVehicleEvidenceMetadata(@PathVariable Long id) {
        if (!vehicleRepository.existsById(id)) {
            throw new BadRequestException("Vehículo no encontrado con ID: " + id);
        }

        List<VehicleEvidence> list = vehicleEvidenceRepository.findByVehicleIdOrderByUploadedAtDesc(id);
        List<Map<String, Object>> result = new ArrayList<>();
        for (VehicleEvidence ev : list) {
            result.add(toDto(ev));
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/evidence/{id}/image")
    public ResponseEntity<byte[]> getEvidenceImage(@PathVariable Long id) {
        return buildImageResponse(id);
    }

    @GetMapping("/vehicles/{vehicleId}/evidences/{evidenceId}/image")
    public ResponseEntity<byte[]> getVehicleEvidenceImage(
            @PathVariable Long vehicleId,
            @PathVariable Long evidenceId) {
        return buildImageResponse(evidenceId);
    }

    private ResponseEntity<byte[]> buildImageResponse(Long id) {
        VehicleEvidence ev = vehicleEvidenceRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Evidencia no encontrada con ID: " + id));

        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(ev.getContentType());
        } catch (Exception e) {
            mediaType = MediaType.IMAGE_JPEG;
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .body(ev.getImageData());
    }

    @DeleteMapping({"/vehicles/{id}/evidences/{evidenceId}", "/vehicles/{id}/evidence/{evidenceId}"})
    public ResponseEntity<Void> deleteEvidence(@PathVariable Long id, @PathVariable Long evidenceId) {
        VehicleEvidence ev = vehicleEvidenceRepository.findById(evidenceId)
                .orElseThrow(() -> new BadRequestException("Evidencia no encontrada con ID: " + evidenceId));
        if (ev.getVehicle() == null || !ev.getVehicle().getId().equals(id)) {
            throw new BadRequestException("La evidencia no pertenece al vehículo especificado.");
        }
        vehicleEvidenceRepository.delete(ev);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> toDto(VehicleEvidence ev) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", ev.getId());
        item.put("vehicleId", ev.getVehicle() != null ? ev.getVehicle().getId() : null);
        item.put("tipo", ev.getTipo());
        item.put("description", ev.getDescription());
        item.put("uploadedBy", ev.getUploadedBy());
        item.put("contentType", ev.getContentType());
        item.put("sizeBytes", ev.getSizeBytes());
        item.put("uploadedAt", ev.getUploadedAt().toString());
        item.put("createdAt", ev.getUploadedAt().toString());
        item.put("imageUrl", "/api/evidence/" + ev.getId() + "/image");
        return item;
    }
}
