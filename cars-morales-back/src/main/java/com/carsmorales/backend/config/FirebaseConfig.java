package com.carsmorales.backend.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.database.FirebaseDatabase;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import jakarta.annotation.PostConstruct;
import java.io.InputStream;

@Configuration
public class FirebaseConfig {

    private static final Logger logger = LoggerFactory.getLogger(FirebaseConfig.class);

    private static final String FIREBASE_KEY_FILE = "firebase-key.json";
    private static final String FIREBASE_DB_URL = "https://carsmorales-d60f3-default-rtdb.firebaseio.com";

    @PostConstruct
    public void initializeFirebase() {
        try {
            ClassPathResource resource = new ClassPathResource(FIREBASE_KEY_FILE);
            if (resource.exists()) {
                InputStream serviceAccount = resource.getInputStream();
                FirebaseOptions options = FirebaseOptions.builder()
                        .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                        .setDatabaseUrl(FIREBASE_DB_URL)
                        .build();

                if (FirebaseApp.getApps().isEmpty()) {
                    FirebaseApp.initializeApp(options);
                    logger.info("Firebase App successfully initialized with Realtime Database URL: {}", FIREBASE_DB_URL);
                }
            } else {
                logger.warn("{} not found in classpath. Firebase features will be disabled.", FIREBASE_KEY_FILE);
            }
        } catch (Exception e) {
            logger.error("Failed to initialize Firebase: {}", e.getMessage(), e);
        }
    }

    @Bean
    public FirebaseDatabase firebaseDatabase() {
        try {
            if (!FirebaseApp.getApps().isEmpty()) {
                return FirebaseDatabase.getInstance();
            }
        } catch (Exception e) {
            logger.error("Failed to create FirebaseDatabase bean: {}", e.getMessage());
        }
        return null;
    }
}
