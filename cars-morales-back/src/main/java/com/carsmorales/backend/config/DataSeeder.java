package com.carsmorales.backend.config;

import com.carsmorales.backend.model.Role;
import com.carsmorales.backend.model.ServiceEntity;
import com.carsmorales.backend.model.User;
import com.carsmorales.backend.repository.ServiceRepository;
import com.carsmorales.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public DataSeeder(
            UserRepository userRepository,
            ServiceRepository serviceRepository,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        ensureRoleCheckConstraint();
        seedAdminUser();
        seedServices();
    }

    /**
     * Hibernate ddl-auto=update no actualiza el CHECK constraint de enums en PostgreSQL.
     * Eliminamos cualquier constraint viejo sobre users.role y lo recreamos incluyendo MECHANIC.
     */
    private void ensureRoleCheckConstraint() {
        try {
            List<String> constraintNames = jdbcTemplate.queryForList(
                    "SELECT c.conname " +
                    "FROM pg_constraint c " +
                    "JOIN pg_class t ON c.conrelid = t.oid " +
                    "WHERE t.relname = 'users' AND c.contype = 'c' " +
                    "AND pg_get_constraintdef(c.oid) ILIKE '%role%'",
                    String.class
            );

            for (String conname : constraintNames) {
                if (conname != null && conname.matches("^[a-zA-Z0-9_]+$")) {
                    jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS " + conname);
                    logger.info("Dropped legacy check constraint '{}' on users table.", conname);
                }
            }

            jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
            jdbcTemplate.execute("ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('ADMIN', 'MECHANIC', 'CLIENT'))");
            logger.info("Ensured users_role_check constraint allows ADMIN, MECHANIC, CLIENT.");
        } catch (Exception e) {
            logger.error("Error updating users_role_check constraint: {}", e.getMessage(), e);
        }
    }

    private String generateUniquePin() {
        for (int i = 0; i < 100; i++) {
            String pin = String.format("%04d", (int) (Math.random() * 10000));
            if (!userRepository.existsByWearablePin(pin)) {
                return pin;
            }
        }
        return null;
    }

    private void seedAdminUser() {
        try {
            if (userRepository.count() == 0) {
                logger.info("Users table is empty. Initializing default ADMIN user...");
                User adminUser = User.builder()
                        .name("Gerente General")
                        .email("gerente@carsmorales.com")
                        .password(passwordEncoder.encode("admin123"))
                        .role(Role.ADMIN)
                        .wearablePin("0000")
                        .build();
                userRepository.save(adminUser);
                logger.info("Default ADMIN user created successfully (Email: gerente@carsmorales.com, PIN: 0000)");
            } else {
                logger.info("Users table already contains records. Verifying PINs for existing users...");
            }

            if (!userRepository.existsByEmail("mecanico@carsmorales.com")) {
                User mechanicUser = User.builder()
                        .name("Ing. Carlos Morales (Mecánico)")
                        .email("mecanico@carsmorales.com")
                        .password(passwordEncoder.encode("mecanico123"))
                        .role(Role.MECHANIC)
                        .wearablePin(generateUniquePin())
                        .build();
                userRepository.save(mechanicUser);
                logger.info("Default MECHANIC user created successfully (Email: mecanico@carsmorales.com)");
            }

            userRepository.findAll().forEach(user -> {
                if (user.getWearablePin() == null || user.getWearablePin().trim().isEmpty()) {
                    if (user.getRole() == Role.ADMIN && !userRepository.existsByWearablePin("0000")) {
                        user.setWearablePin("0000");
                    } else {
                        user.setWearablePin(generateUniquePin());
                    }
                    userRepository.save(user);
                    logger.info("Assigned wearable PIN '{}' to existing user {}", user.getWearablePin(), user.getEmail());
                }
            });
        } catch (Exception e) {
            logger.error("Error during user seeding (non-fatal): {}", e.getMessage(), e);
        }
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
