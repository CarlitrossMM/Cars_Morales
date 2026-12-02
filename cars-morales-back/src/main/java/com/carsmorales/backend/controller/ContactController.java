package com.carsmorales.backend.controller;

import com.carsmorales.backend.exception.BadRequestException;
import com.carsmorales.backend.model.ContactMessage;
import com.carsmorales.backend.repository.ContactMessageRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactMessageRepository contactMessageRepository;

    public ContactController(ContactMessageRepository contactMessageRepository) {
        this.contactMessageRepository = contactMessageRepository;
    }

    @PostMapping
    public ResponseEntity<ContactMessage> createContactMessage(@RequestBody Map<String, String> payload) {
        String nombre = payload.get("nombre");
        String email = payload.get("email");
        String telefono = payload.get("telefono");
        String asunto = payload.get("asunto");
        String mensaje = payload.get("mensaje");

        if (nombre == null || nombre.trim().isEmpty()
                || email == null || email.trim().isEmpty()
                || mensaje == null || mensaje.trim().isEmpty()) {
            throw new BadRequestException("Nombre, correo y mensaje son obligatorios.");
        }

        ContactMessage entity = ContactMessage.builder()
                .nombre(nombre.trim())
                .email(email.trim())
                .telefono(telefono != null ? telefono.trim() : "")
                .asunto(asunto != null && !asunto.trim().isEmpty() ? asunto.trim() : "Consulta General")
                .mensaje(mensaje.trim())
                .createdAt(LocalDateTime.now())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(contactMessageRepository.save(entity));
    }

    @GetMapping
    public ResponseEntity<List<ContactMessage>> getAllContactMessages() {
        return ResponseEntity.ok(contactMessageRepository.findAllByOrderByCreatedAtDesc());
    }
}
