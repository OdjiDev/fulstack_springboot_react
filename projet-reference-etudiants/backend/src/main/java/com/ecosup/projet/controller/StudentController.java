package com.ecosup.projet.controller;

import com.ecosup.projet.dto.StudentDTO;
import com.ecosup.projet.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

/**
 * API REST de référence pour les étudiants.
 * Tous les endpoints sont préfixés par /api.
 */
@RestController
@RequestMapping("/api/students")
@Tag(name = "Étudiants", description = "CRUD de référence à reproduire pour Course et Enrollment")
public class StudentController {

    private final StudentService studentService;

    // Injection par constructeur : Spring fournit le service.
    // Pas de "new StudentService()" (voir Cours 2).
    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    @Operation(summary = "Lister tous les étudiants")
    public List<StudentDTO> getAll() {
        return studentService.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un étudiant par son id")
    public StudentDTO getById(@PathVariable Long id) {
        return studentService.findById(id);
    }

    @PostMapping
    @Operation(summary = "Créer un étudiant (201 Created)")
    public ResponseEntity<StudentDTO> create(@Valid @RequestBody StudentDTO dto) {
        StudentDTO created = studentService.create(dto);
        return ResponseEntity
                .created(URI.create("/api/students/" + created.getId()))
                .body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier un étudiant existant")
    public StudentDTO update(@PathVariable Long id, @Valid @RequestBody StudentDTO dto) {
        return studentService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un étudiant (204 No Content)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        studentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
