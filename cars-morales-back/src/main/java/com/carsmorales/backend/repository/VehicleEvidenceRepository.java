package com.carsmorales.backend.repository;

import com.carsmorales.backend.model.VehicleEvidence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VehicleEvidenceRepository extends JpaRepository<VehicleEvidence, Long> {
    void deleteByVehicleId(Long vehicleId);
    List<VehicleEvidence> findByVehicleId(Long vehicleId);
    List<VehicleEvidence> findByVehicleIdOrderByUploadedAtDesc(Long vehicleId);
}
