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

    public VehicleService(VehicleRepository vehicleRepository, UserRepository userRepository, FirebaseService firebaseService) {
        this.vehicleRepository = vehicleRepository;
        this.userRepository = userRepository;
        this.firebaseService = firebaseService;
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
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new BadRequestException("Vehículo no encontrado con ID: " + vehicleId));

        String oldStatus = vehicle.getRepairStatus();
        vehicle.setRepairStatus(newStatus);
        Vehicle updatedVehicle = vehicleRepository.save(vehicle);

        logger.info("Vehicle ID {} status updated from '{}' to '{}'", vehicleId, oldStatus, newStatus);

        // Si el estado pasa a "Listo" Y tiene cuenta web vinculada
        if ("Listo".equalsIgnoreCase(newStatus.trim())) {
            if (vehicle.getUser() != null) {
                Long userId = vehicle.getUser().getId();

                // 1. Escribir notificación en Firebase Realtime Database para el Smartwatch (SE EJECUTA SIEMPRE)
                try {
                    logger.info("Vehicle status 'Listo' with linked User ID {}. Writing to Firebase RTDB...", userId);
                    firebaseService.writeWearableNotification(userId, vehicle);
                } catch (Exception e) {
                    logger.error("Error escribiendo notificación wearable en Firebase RTDB para usuario {}: {}", userId, e.getMessage(), e);
                }

                // 2. Enviar push notification FCM en bloque try-catch aislado (evita detener el flujo si el token es demo/inválido)
                try {
                    firebaseService.sendPushNotification(
                            vehicle.getFcmToken(),
                            "Cars Morales",
                            "¡Tu auto está listo para recoger!"
                    );
                } catch (Exception e) {
                    logger.warn("No se pudo enviar la notificación push FCM (Token demo/inválido '{}'): {}", vehicle.getFcmToken(), e.getMessage());
                }
            } else {
                logger.info("Vehicle status changed to 'Listo' but skipped notifications because no web User is linked (Client of pass).");
            }
        }

        return updatedVehicle;
    }

    public Vehicle updateQuoteDetails(Long vehicleId, String quoteDetails) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new BadRequestException("Vehículo no encontrado con ID: " + vehicleId));

        vehicle.setQuoteDetails(quoteDetails);
        return vehicleRepository.save(vehicle);
    }

    public void deleteVehicle(Long id) {
        if (!vehicleRepository.existsById(id)) {
            throw new BadRequestException("Vehículo no encontrado con ID: " + id);
        }
        vehicleRepository.deleteById(id);
        logger.info("Vehicle ID {} deleted successfully.", id);
    }
}
