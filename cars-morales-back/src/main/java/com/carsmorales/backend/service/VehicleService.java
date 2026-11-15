package com.carsmorales.backend.service;

import com.carsmorales.backend.exception.BadRequestException;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.model.Vehicle;
import com.carsmorales.backend.repository.UserRepository;
import com.carsmorales.backend.repository.VehicleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VehicleService {

    private static final Logger logger = LoggerFactory.getLogger(VehicleService.class);

    private final VehicleRepository vehicleRepository;
    private final UserRepository userRepository;
    private final FirebaseService firebaseService;
    private final com.carsmorales.backend.repository.VehicleEvidenceRepository vehicleEvidenceRepository;

    public VehicleService(VehicleRepository vehicleRepository, UserRepository userRepository, FirebaseService firebaseService, com.carsmorales.backend.repository.VehicleEvidenceRepository vehicleEvidenceRepository) {
        this.vehicleRepository = vehicleRepository;
        this.userRepository = userRepository;
        this.firebaseService = firebaseService;
        this.vehicleEvidenceRepository = vehicleEvidenceRepository;
    }

    public List<Vehicle> getAllVehicles() {
        return vehicleRepository.findAll();
    }

    public List<Vehicle> getVehiclesByUserId(Long userId) {
        return vehicleRepository.findByUserId(userId);
    }

    public Vehicle createVehicle(Vehicle vehicle, Long userId) {
        if (vehicle.getModel() == null || vehicle.getPlate() == null) {
            throw new BadRequestException("Modelo y placa son requeridos.");
        }
        if (vehicle.getRepairStatus() == null || vehicle.getRepairStatus().trim().isEmpty()) {
            vehicle.setRepairStatus("En diagnóstico");
        }

        if (userId != null) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new BadRequestException("Usuario no encontrado con ID: " + userId));
            vehicle.setUser(user);
            vehicle.setOwnerName(user.getName()); // auto fill ownerName from User if linked
        } else {
            vehicle.setUser(null);
        }

        return vehicleRepository.save(vehicle);
    }

    public Vehicle updateRepairStatus(Long vehicleId, String newStatus) {
        if (!com.carsmorales.backend.model.RepairStatus.isValid(newStatus)) {
            throw new BadRequestException("Estado de reparación inválido: " + newStatus + ". Debe ser uno de: " + com.carsmorales.backend.model.RepairStatus.CANONICAL_STATUSES);
        }
        String canonicalStatus = com.carsmorales.backend.model.RepairStatus.canonicalize(newStatus);

        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new BadRequestException("Vehículo no encontrado con ID: " + vehicleId));

        String oldStatus = vehicle.getRepairStatus();
        vehicle.setRepairStatus(canonicalStatus);
        Vehicle updatedVehicle = vehicleRepository.save(vehicle);

        logger.info("Vehicle ID {} status updated from '{}' to '{}'", vehicleId, oldStatus, canonicalStatus);

        // Regla de despacho push (D10 / R4-3):
        // Evaluar vehicle.getUser(). Si es null, no enviar notificación push.
        if (vehicle.getUser() != null) {
            Long userId = vehicle.getUser().getId();
            String targetToken = vehicle.getUser().getFcmToken();
            if (targetToken == null || targetToken.trim().isEmpty()) {
                targetToken = vehicle.getFcmToken(); // respaldo de smartwatch
            }

            // Wearable RTDB si pasa a "Listo"
            if (com.carsmorales.backend.model.RepairStatus.LISTO.equalsIgnoreCase(canonicalStatus)) {
                try {
                    logger.info("Vehicle status 'Listo' with linked User ID {}. Writing to Firebase RTDB...", userId);
                    firebaseService.writeWearableNotification(userId, vehicle);
                } catch (Exception e) {
                    logger.error("Error escribiendo notificación wearable en Firebase RTDB para usuario {}: {}", userId, e.getMessage(), e);
                }
            }

            // Despachar push en los 4 estados canónicos
            try {
                String pushTitle = "Cars Morales";
                String pushBody = "Tu vehículo con placas " + vehicle.getPlate() + " cambió de estado a: " + canonicalStatus;
                firebaseService.sendPushNotification(
                        targetToken,
                        pushTitle,
                        pushBody,
                        "VEHICLE_STATUS",
                        canonicalStatus,
                        String.valueOf(vehicle.getId())
                );
            } catch (Exception e) {
                logger.warn("No se pudo enviar la notificación push FCM (Token '{}'): {}", targetToken, e.getMessage());
            }
        } else {
            logger.info("Vehicle status changed to '{}' but skipped notifications because no web User is linked.", canonicalStatus);
        }

        return updatedVehicle;
    }

    public Vehicle updateQuoteDetails(Long vehicleId, String quoteDetails) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new BadRequestException("Vehículo no encontrado con ID: " + vehicleId));

        vehicle.setQuoteDetails(quoteDetails);
        return vehicleRepository.save(vehicle);
    }

    public Vehicle linkUser(Long vehicleId, Long userId) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new BadRequestException("Vehículo no encontrado con ID: " + vehicleId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("Usuario no encontrado con ID: " + userId));

        vehicle.setUser(user);
        vehicle.setOwnerName(user.getName());
        return vehicleRepository.save(vehicle);
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteVehicle(Long id) {
        if (!vehicleRepository.existsById(id)) {
            throw new BadRequestException("Vehículo no encontrado con ID: " + id);
        }
        vehicleEvidenceRepository.deleteByVehicleId(id);
        vehicleRepository.deleteById(id);
        logger.info("Vehicle ID {} and its associated evidence deleted successfully.", id);
    }
}
