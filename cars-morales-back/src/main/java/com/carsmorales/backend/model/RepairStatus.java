package com.carsmorales.backend.model;

import java.util.Arrays;
import java.util.List;

public class RepairStatus {
    public static final String EN_DIAGNOSTICO = "En diagnóstico";
    public static final String HOJALATERIA = "Hojalatería";
    public static final String PINTURA = "Pintura";
    public static final String LISTO = "Listo";

    public static final List<String> CANONICAL_STATUSES = Arrays.asList(
            EN_DIAGNOSTICO,
            HOJALATERIA,
            PINTURA,
            LISTO
    );

    public static boolean isValid(String status) {
        if (status == null) return false;
        return CANONICAL_STATUSES.stream().anyMatch(s -> s.equalsIgnoreCase(status.trim()));
    }

    public static String canonicalize(String status) {
        if (status == null) return null;
        for (String s : CANONICAL_STATUSES) {
            if (s.equalsIgnoreCase(status.trim())) {
                return s;
            }
        }
        return status;
    }
}
