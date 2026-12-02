package com.carsmorales.backend.model;

import java.util.Arrays;
import java.util.List;

public class RepairStatus {
    public static final String EN_DIAGNOSTICO = "En diagnóstico";
    public static final String HOJALATERIA = "Hojalatería";
    public static final String PINTURA = "Pintura";
    public static final String REPARANDO = "Reparando";
    public static final String PENDING_ADMIN_APPROVAL = "PENDING_ADMIN_APPROVAL";
    public static final String READY = "READY";
    public static final String LISTO = "Listo";

    public static final List<String> CANONICAL_STATUSES = Arrays.asList(
            EN_DIAGNOSTICO,
            HOJALATERIA,
            PINTURA,
            REPARANDO,
            PENDING_ADMIN_APPROVAL,
            READY,
            LISTO
    );

    public static boolean isValid(String status) {
        if (status == null || status.trim().isEmpty()) return false;
        String norm = status.trim();
        if (norm.equalsIgnoreCase("En revisión")
                || norm.equalsIgnoreCase("Listo - Por validar")
                || norm.equalsIgnoreCase("Listo para entrega")) {
            return true;
        }
        return CANONICAL_STATUSES.stream().anyMatch(s -> s.equalsIgnoreCase(norm));
    }

    public static String canonicalize(String status) {
        if (status == null) return null;
        String norm = status.trim();
        if (norm.equalsIgnoreCase("En revisión")) {
            return EN_DIAGNOSTICO;
        }
        if (norm.equalsIgnoreCase("Listo - Por validar") || norm.equalsIgnoreCase(PENDING_ADMIN_APPROVAL)) {
            return PENDING_ADMIN_APPROVAL;
        }
        if (norm.equalsIgnoreCase(READY) || norm.equalsIgnoreCase("Listo para entrega")) {
            return READY;
        }
        for (String s : CANONICAL_STATUSES) {
            if (s.equalsIgnoreCase(norm)) {
                return s;
            }
        }
        return norm;
    }

    public static boolean isReadyStatus(String status) {
        if (status == null) return false;
        String c = canonicalize(status);
        return READY.equalsIgnoreCase(c) || LISTO.equalsIgnoreCase(c);
    }

    public static boolean isApprovalTrigger(String status) {
        if (status == null) return false;
        String c = canonicalize(status);
        return PENDING_ADMIN_APPROVAL.equalsIgnoreCase(c) || isReadyStatus(c);
    }
}
