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

    @PostMapping("/vehicles/{id}/evidence")
    public ResponseEntity<Map<String, Object>> uploadEvidence(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam("tipo") String tipo) {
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
                    .tipo(tipo)
                    .imageData(file.getBytes())
                    .contentType(file.getContentType() != null ? file.getContentType() : "image/jpeg")
                    .sizeBytes(file.getSize())
                    .uploadedAt(LocalDateTime.now())
                    .build();

            VehicleEvidence saved = vehicleEvidenceRepository.save(evidence);

            Map<String, Object> resp = new HashMap<>();
            resp.put("id", saved.getId());
            resp.put("vehicleId", vehicle.getId());
            resp.put("tipo", saved.getTipo());
            resp.put("contentType", saved.getContentType());
            resp.put("sizeBytes", saved.getSizeBytes());
            resp.put("uploadedAt", saved.getUploadedAt().toString());

            return ResponseEntity.status(HttpStatus.CREATED).body(resp);
        } catch (Exception e) {
            throw new BadRequestException("Error al procesar archivo de evidencia: " + e.getMessage());
        }
    }

    @GetMapping("/vehicles/{id}/evidence")
    public ResponseEntity<List<Map<String, Object>>> getVehicleEvidenceMetadata(@PathVariable Long id) {
        if (!vehicleRepository.existsById(id)) {
            throw new BadRequestException("Vehículo no encontrado con ID: " + id);
        }

        List<VehicleEvidence> list = vehicleEvidenceRepository.findByVehicleId(id);
        List<Map<String, Object>> result = new ArrayList<>();
        for (VehicleEvidence ev : list) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", ev.getId());
            item.put("tipo", ev.getTipo());
            item.put("contentType", ev.getContentType());
            item.put("sizeBytes", ev.getSizeBytes());
            item.put("uploadedAt", ev.getUploadedAt().toString());
            result.add(item);
        }

        return ResponseEntity.ok(result);
    }

    @GetMapping("/evidence/{id}/image")
    public ResponseEntity<byte[]> getEvidenceImage(@PathVariable Long id) {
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
}
