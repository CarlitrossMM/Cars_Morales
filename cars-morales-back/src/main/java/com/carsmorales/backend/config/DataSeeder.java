package com.carsmorales.backend.config;

import com.carsmorales.backend.model.Role;
import com.carsmorales.backend.model.ServiceEntity;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.repository.ServiceRepository;
import com.carsmorales.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, ServiceRepository serviceRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        seedAdminUser();
        seedServices();
    }

    private void seedAdminUser() {
        if (userRepository.count() == 0) {
            logger.info("Users table is empty. Initializing default ADMIN user...");
            User adminUser = User.builder()
                    .name("Gerente General")
                    .email("gerente@carsmorales.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .wearablePin("0000") // Admin PIN reservado
                    .build();
            userRepository.save(adminUser);
            logger.info("Default ADMIN user created successfully (Email: gerente@carsmorales.com, PIN: 0000)");
        } else {
            logger.info("Users table already contains records. Verifying PINs for existing users...");
        }

        // Asegurar usuario MECHANIC por defecto para el módulo de taller
        if (!userRepository.existsByEmail("mecanico@carsmorales.com")) {
            String mechanicPin;
            do {
                mechanicPin = String.format("%04d", (int)(Math.random() * 10000));
            } while (userRepository.existsByWearablePin(mechanicPin));

            User mechanicUser = User.builder()
                    .name("Ing. Carlos Morales (Mecánico)")
                    .email("mecanico@carsmorales.com")
                    .password(passwordEncoder.encode("mecanico123"))
                    .role(Role.MECHANIC)
                    .wearablePin(mechanicPin)
                    .build();
            userRepository.save(mechanicUser);
            logger.info("Default MECHANIC user created successfully (Email: mecanico@carsmorales.com)");
        }

        // Asignar PIN a cualquier usuario existente (Admin o Cliente) que no tenga PIN asignado en la BD
        userRepository.findAll().forEach(user -> {
            if (user.getWearablePin() == null || user.getWearablePin().trim().isEmpty()) {
                if (user.getRole() == Role.ADMIN) {
                    user.setWearablePin("0000");
                } else {
                    // Generar PIN único de 4 dígitos
                    String pin;
                    do {
                        pin = String.format("%04d", (int)(Math.random() * 10000));
                    } while (userRepository.existsByWearablePin(pin));
                    user.setWearablePin(pin);
                }
                userRepository.save(user);
                logger.info("Assigned wearable PIN '{}' to existing user {}", user.getWearablePin(), user.getEmail());
            }
        });
    }

    private void seedServices() {
        String[][] servicesData = {
            {"Pintura Automotriz Completa", "Acabado de fábrica con cabina de horneado premium. Pintura poliuretánica de alta resistencia con acabado espejo y protección UV.", "Desde $8,500"},
            {"Pintura Parcial / Retoque", "Reparación de rayones y desportilladuras con igualación de color computarizada. Ideal para impactos menores.", "Desde $1,200"},
            {"Pulido y Encerado Premium", "Restauración del brillo con pulido en 3 pasos y cera carnauba profesional. Elimina micro-rayones y oxidación.", "Desde $1,800"},
            {"Hojalatería Estructural", "Restauración estructural con técnicas de enderezado asistido por hidráulica. Reparamos chasis, salpicaderas y paneles.", "Desde $3,500"},
            {"Reparación de Abolladuras (PDR)", "Técnica sin pintura para abolladuras menores preservando la pintura original. Rápido y económico.", "Desde $800"},
            {"Cambio de Paneles y Salpicaderas", "Sustitución de paneles, puertas, cofres y cajuelas con piezas OEM. Incluye ajuste y soldadura.", "Desde $2,500"},
            {"Afinación Mayor", "Servicio integral con insumos sintéticos premium: aceite, filtros, bujías de iridio, inyectores y calibración.", "Desde $3,200"},
            {"Afinación Menor", "Mantenimiento básico: cambio de aceite y filtro, niveles de líquidos, bandas, mangueras y presión de llantas.", "Desde $1,500"},
            {"Cambio de Aceite y Filtros", "Cambio de aceite mineral, semi-sintético o sintético con filtro nuevo. Marcas: Mobil, Castrol, Pennzoil.", "Desde $650"},
            {"Sistema de Frenos", "Revisión y reparación completa: balatas, discos, tambores, líquido de frenos y calibración.", "Desde $1,200"},
            {"Sistema de Suspensión", "Diagnóstico y reparación de amortiguadores, resortes, rótulas, terminales y barras estabilizadoras.", "Desde $1,800"},
            {"Cambio de Clutch / Embrague", "Reemplazo completo del kit de embrague: disco, plato y collarín. Incluye rectificación de volante.", "Desde $4,500"},
            {"Diagnóstico por Escáner OBD-II", "Lectura avanzada de fallas con escáner multimarca. Detectamos códigos en ECU, transmisión, ABS y airbags.", "Desde $350"},
            {"Sistema Eléctrico Automotriz", "Diagnóstico y reparación: alternador, marcha, batería, fusibles, arneses y cableado.", "Desde $500"},
            {"Recarga de Aire Acondicionado", "Recarga de gas refrigerante, detección de fugas UV, limpieza de evaporador y revisión del sistema.", "Desde $900"},
            {"Servicio de Transmisión", "Cambio de aceite de transmisión automática o manual, revisión de bandas y filtro.", "Desde $1,600"},
            {"Alineación y Balanceo", "Alineación computarizada de 4 ruedas y balanceo dinámico. Mejora estabilidad y reduce desgaste.", "Desde $600"}
        };

        int seedCount = 0;
        for (String[] s : servicesData) {
            if (!serviceRepository.existsByName(s[0])) {
                serviceRepository.save(ServiceEntity.builder()
                        .name(s[0])
                        .description(s[1])
                        .estimatedPrice(s[2])
                        .build());
                seedCount++;
            }
        }

        if (seedCount > 0) {
            logger.info("Seeded {} new services into the database (total: {}).", seedCount, serviceRepository.count());
        } else {
            logger.info("All {} services already exist. Skipping service seed.", serviceRepository.count());
        }
    }
}
