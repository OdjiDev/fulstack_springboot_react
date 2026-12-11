package com.ecosup.projet.mapper;

import com.ecosup.projet.dto.StudentDTO;
import com.ecosup.projet.entity.Student;

/**
 * Mapper simple Entity <-> DTO.
 * Aucune dépendance à Spring : facile à tester et à réutiliser.
 */
public final class StudentMapper {

    private StudentMapper() {
        // Classe utilitaire : pas d'instance
    }

    public static StudentDTO toDto(Student student) {
        if (student == null) {
            return null;
        }
        return new StudentDTO(
                student.getId(),
                student.getFirstName(),
                student.getLastName(),
                student.getEmail(),
                student.getBirthDate()
        );
    }

    public static Student toEntity(StudentDTO dto) {
        Student student = new Student();
        copyToEntity(dto, student);
        return student;
    }

    /**
     * Copie les champs modifiables du DTO vers l'entité existante.
     * L'id n'est jamais copié : c'est celui de l'entité en base qui fait foi.
     */
    public static void copyToEntity(StudentDTO dto, Student student) {
        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setEmail(dto.getEmail());
        student.setBirthDate(dto.getBirthDate());
    }
}
