package com.carsmorales.backend.service;

import com.carsmorales.backend.exception.BadRequestException;
import com.carsmorales.backend.model.AdminNotification;
import com.carsmorales.backend.model.RepairStatus;
import com.carsmorales.backend.model.Role;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.model.Vehicle;
import com.carsmorales.backend.repository.AdminNotificationRepository;
import com.carsmorales.backend.repository.UserRepository;
import com.carsmorales.backend.repository.VehicleEvidenceRepository;
import com.carsmorales.backend.repository.VehicleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class VehicleService {

    private static final Logger logger = LoggerFactory.getLogger(VehicleService.class);

    private final VehicleRepository vehicleRepository;
    private final UserRepository userRepository;
    private final FirebaseService firebaseService;
    private final VehicleEvidenceRepository vehicleEvidenceRepository;
    private final AdminNotificationRepository adminNotificationRepository;

    public VehicleService(
            VehicleRepository vehicleRepository,
            UserRepository userRepository,
            FirebaseService firebaseService,
            VehicleEvidenceRepository vehicleEvidenceRepository,
            AdminNotificationRepository adminNotificationRepository) {
        this.vehicleRepository = vehicleRepository;
        this.userRepository = userRepository;
        this.firebaseService = firebaseService;
        this.vehicleEvidenceRepository = vehicleEvidenceRepository;
        this.adminNotificationRepository = adminNotificationRepository;
    }

    public List<Vehicle> getAllVehicles() {
        return vehicleRepository.findAll();
    }

    public Vehicle getVehicleById(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("Vehículo no encontrado con ID: " + id));
    }

    public List<Vehicle> getVehiclesByUserId(Long userId) {
        return vehicleRepository.findByUserId(userId);
    }

    public List<Vehicle> getPendingApprovalVehicles() {
        return vehicleRepository.findAll().stream()
                .filter(v -> RepairStatus.PENDING_ADMIN_APPROVAL.equalsIgnoreCase(v.getRepairStatus()))
                .toList();
    }

    public Vehicle createVehicle(Vehicle vehicle, Long userId) {
        if (vehicle.getModel() == null || vehicle.getPlate() == null) {
            throw new BadRequestException("Modelo y placa son requeridos.");
        }
        if (vehicle.getRepairStatus() == null || vehicle.getRepairStatus().trim().isEmpty()) {
            vehicle.setRepairStatus(RepairStatus.EN_DIAGNOSTICO);
        }

        if (userId != null) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new BadRequestException("Usuario no encontrado con ID: " + userId));
            vehicle.setUser(user);
            vehicle.setOwnerName(user.getName());
        } else {
            vehicle.setUser(null);
        }

        return vehicleRepository.save(vehicle);
    }

    public Vehicle updateRepairStatus(Long vehicleId, String newStatus) {
        return updateRepairStatus(vehicleId, newStatus, null, null);
    }

    public Vehicle updateRepairStatus(Long vehicleId, String newStatus, String actorRole, String actorName) {
        if (!RepairStatus.isValid(newStatus)) {
            throw new BadRequestException("Estado de reparación inválido: " + newStatus + ". Debe ser uno de: " + RepairStatus.CANONICAL_STATUSES);
        }

        String canonicalStatus = RepairStatus.canonicalize(newStatus);

        // Regla crítica de doble validación:
        // Si quien marca como "Listo" / "READY" / "PENDING_ADMIN_APPROVAL" es un MECÁNICO,
        // NO se notifica al cliente todavía: pasa a PENDING_ADMIN_APPROVAL y solo alerta al ADMIN.
        boolean isMechanic = actorRole != null && "MECHANIC".equalsIgnoreCase(actorRole.trim());
        if (isMechanic && RepairStatus.isApprovalTrigger(canonicalStatus)) {
            canonicalStatus = RepairStatus.PENDING_ADMIN_APPROVAL;
        }

        Vehicle vehicle = getVehicleById(vehicleId);
        String oldStatus = vehicle.getRepairStatus();
        vehicle.setRepairStatus(canonicalStatus);

        if (RepairStatus.PENDING_ADMIN_APPROVAL.equalsIgnoreCase(canonicalStatus)) {
            vehicle.setPendingApprovalAt(LocalDateTime.now());
            Vehicle updatedVehicle = vehicleRepository.save(vehicle);
            logger.info("Vehicle ID {} moved to PENDING_ADMIN_APPROVAL by {} ({})", vehicleId, actorName, actorRole);
            notifyAdminsForValidation(updatedVehicle, actorName);
            return updatedVehicle;
        }

        if (RepairStatus.isReadyStatus(canonicalStatus)) {
            vehicle.setApprovedAt(LocalDateTime.now());
            if (actorName != null && !actorName.trim().isEmpty()) {
                vehicle.setApprovedBy(actorName.trim());
            }
            markVehicleAdminNotificationsRead(vehicleId);
        }

        Vehicle updatedVehicle = vehicleRepository.save(vehicle);
        logger.info("Vehicle ID {} status updated from '{}' to '{}' by {}", vehicleId, oldStatus, canonicalStatus, actorRole);

        notifyClientOnStatusChange(updatedVehicle, canonicalStatus);
        return updatedVehicle;
    }

    @Transactional
    public Vehicle approveVehicleReady(Long vehicleId, Long adminId, String adminName) {
        Vehicle vehicle = getVehicleById(vehicleId);
        String approverName = adminName;

        if ((approverName == null || approverName.trim().isEmpty()) && adminId != null) {
            approverName = userRepository.findById(adminId).map(User::getName).orElse("Administrador");
        }
        if (approverName == null || approverName.trim().isEmpty()) {
            approverName = "Administrador";
        }

        vehicle.setRepairStatus(RepairStatus.READY);
        vehicle.setApprovedAt(LocalDateTime.now());
        vehicle.setApprovedBy(approverName);
        Vehicle saved = vehicleRepository.save(vehicle);

        markVehicleAdminNotificationsRead(vehicleId);
        logger.info("Vehicle ID {} APPROVED READY by Admin '{}'", vehicleId, approverName);

        notifyClientOnStatusChange(saved, RepairStatus.READY);
        return saved;
    }

    @Transactional
    public Vehicle rejectVehicleApproval(Long vehicleId, String returnStatus, String notes) {
        Vehicle vehicle = getVehicleById(vehicleId);
        String nextStatus = (returnStatus != null && RepairStatus.isValid(returnStatus) && !RepairStatus.isApprovalTrigger(returnStatus))
                ? RepairStatus.canonicalize(returnStatus)
                : RepairStatus.EN_DIAGNOSTICO;

        vehicle.setRepairStatus(nextStatus);
        if (notes != null && !notes.trim().isEmpty()) {
            String existing = vehicle.getRepairNotes() != null ? vehicle.getRepairNotes().trim() : "";
            String prefix = "[Observación Admin] " + notes.trim();
            vehicle.setRepairNotes(existing.isEmpty() ? prefix : prefix + "\n" + existing);
        }
        Vehicle saved = vehicleRepository.save(vehicle);

        markVehicleAdminNotificationsRead(vehicleId);
        logger.info("Vehicle ID {} approval rejected -> returned to '{}'", vehicleId, nextStatus);
        return saved;
    }

    private void notifyAdminsForValidation(Vehicle vehicle, String actorName) {
        String mechanicLabel = (actorName != null && !actorName.trim().isEmpty()) ? actorName.trim() : "Mecánico de taller";
        String title = "Vehículo listo para validación";
        String message = mechanicLabel + " marcó " + vehicle.getModel() + " (" + vehicle.getPlate() + ") como Listo. Revisa las evidencias y aprueba su entrega.";

        AdminNotification adminAlert = AdminNotification.builder()
                .type("ADMIN_VALIDATION_REQUIRED")
                .title(title)
                .message(message)
                .vehicleId(vehicle.getId())
                .vehiclePlate(vehicle.getPlate())
                .vehicleModel(vehicle.getModel())
                .triggeredBy(mechanicLabel)
                .read(false)
                .createdAt(LocalDateTime.now())
                .build();
        adminNotificationRepository.save(adminAlert);

        List<User> admins = userRepository.findByRole(Role.ADMIN);
        for (User admin : admins) {
            if (admin.getFcmToken() != null && !admin.getFcmToken().trim().isEmpty()) {
                try {
                    firebaseService.sendPushNotification(
                            admin.getFcmToken(),
                            title,
                            message,
                            "ADMIN_VALIDATION_REQUIRED",
                            RepairStatus.PENDING_ADMIN_APPROVAL,
                            String.valueOf(vehicle.getId())
                    );
                } catch (Exception e) {
                    logger.warn("No se pudo enviar push de validación al Admin {}: {}", admin.getEmail(), e.getMessage());
                }
            }
        }
    }

    private void markVehicleAdminNotificationsRead(Long vehicleId) {
        List<AdminNotification> pending = adminNotificationRepository.findByVehicleIdAndReadFalse(vehicleId);
        if (!pending.isEmpty()) {
            pending.forEach(n -> n.setRead(true));
            adminNotificationRepository.saveAll(pending);
        }
    }

    private void notifyClientOnStatusChange(Vehicle vehicle, String canonicalStatus) {
        if (RepairStatus.PENDING_ADMIN_APPROVAL.equalsIgnoreCase(canonicalStatus)) {
            return; // Regla estricta: jamás notificar al cliente durante PENDING_ADMIN_APPROVAL
        }

        if (RepairStatus.isReadyStatus(canonicalStatus)) {
            Long rtdbUserId = vehicle.getUser() != null ? vehicle.getUser().getId() : null;
            try {
                logger.info("Vehicle status '{}' approved (userId={}). Writing wearable notification to Firebase RTDB...", canonicalStatus, rtdbUserId);
                firebaseService.writeWearableNotification(rtdbUserId, vehicle);
            } catch (Exception e) {
                logger.error("Error escribiendo notificación wearable en Firebase RTDB para usuario {}: {}", rtdbUserId, e.getMessage(), e);
            }
        }

        if (vehicle.getUser() == null) {
            logger.info("Vehicle status changed to '{}' without linked web User (skipping FCM push).", canonicalStatus);
            return;
        }

        String targetToken = vehicle.getUser().getFcmToken();
        if (targetToken == null || targetToken.trim().isEmpty()) {
            targetToken = vehicle.getFcmToken();
        }

        try {
            String displayStatus = RepairStatus.isReadyStatus(canonicalStatus) ? "Listo para entrega" : canonicalStatus;
            String pushTitle = RepairStatus.isReadyStatus(canonicalStatus) ? "¡Tu vehículo está listo!" : "Cars Morales";
            String pushBody = RepairStatus.isReadyStatus(canonicalStatus)
                    ? "Tu " + vehicle.getModel() + " (" + vehicle.getPlate() + ") fue validado y está listo para entrega."
                    : "Tu vehículo con placas " + vehicle.getPlate() + " cambió de estado a: " + displayStatus;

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
    }

    public Vehicle updateQuoteDetails(Long vehicleId, String quoteDetails) {
        Vehicle vehicle = getVehicleById(vehicleId);
        vehicle.setQuoteDetails(quoteDetails);
        return vehicleRepository.save(vehicle);
    }

    public Vehicle updateRepairNotes(Long vehicleId, String repairNotes) {
        Vehicle vehicle = getVehicleById(vehicleId);
        vehicle.setRepairNotes(repairNotes);
        return vehicleRepository.save(vehicle);
    }

    public Vehicle linkUser(Long vehicleId, Long userId) {
        Vehicle vehicle = getVehicleById(vehicleId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("Usuario no encontrado con ID: " + userId));

        vehicle.setUser(user);
        vehicle.setOwnerName(user.getName());
        return vehicleRepository.save(vehicle);
    }

    @Transactional
    public void deleteVehicle(Long id) {
        if (!vehicleRepository.existsById(id)) {
            throw new BadRequestException("Vehículo no encontrado con ID: " + id);
        }
        vehicleEvidenceRepository.deleteByVehicleId(id);
        vehicleRepository.deleteById(id);
        logger.info("Vehicle ID {} and its associated evidence deleted successfully.", id);
    }
}
