package com.ecosup.projet.service;

import com.ecosup.projet.dto.StudentDTO;
import com.ecosup.projet.entity.Student;
import com.ecosup.projet.exception.DuplicateEmailException;
import com.ecosup.projet.exception.ResourceNotFoundException;
import com.ecosup.projet.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Tests unitaires du service de reference (JUnit 5 + Mockito).
 * Aucune base de donnees : le repository est simule.
 */
@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private StudentService studentService;

    @Test
    void create_shouldThrowDuplicateEmailException_whenEmailAlreadyExists() {
        when(studentRepository.existsByEmail("alice.dupont@ecosup.fr")).thenReturn(true);

        StudentDTO dto = new StudentDTO(null, "Alice", "Dupont", "Alice.Dupont@EcoSup.fr", null);

        assertThatThrownBy(() -> studentService.create(dto))
                .isInstanceOf(DuplicateEmailException.class)
                .hasMessageContaining("alice.dupont@ecosup.fr");

        verify(studentRepository, never()).save(any(Student.class));
    }

    @Test
    void create_shouldStoreEmailInLowercase() {
        when(studentRepository.existsByEmail("alice.dupont@ecosup.fr")).thenReturn(false);
        when(studentRepository.save(any(Student.class))).thenAnswer(invocation -> {
            Student student = invocation.getArgument(0);
            student.setId(1L);
            return student;
        });

        StudentDTO dto = new StudentDTO(null, "Alice", "Dupont", "  Alice.Dupont@EcoSup.FR ", null);

        StudentDTO created = studentService.create(dto);

        assertThat(created.getId()).isEqualTo(1L);
        assertThat(created.getEmail()).isEqualTo("alice.dupont@ecosup.fr");
    }

    @Test
    void findById_shouldThrowResourceNotFoundException_whenStudentDoesNotExist() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.findById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void update_shouldAcceptUnchangedEmail_withoutDuplicateCheck() {
        Student existing = new Student("Alice", "Dupont", "alice.dupont@ecosup.fr", null);
        existing.setId(1L);

        when(studentRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(studentRepository.save(existing)).thenReturn(existing);

        StudentDTO dto = new StudentDTO(null, "Alice", "Dupont", "ALICE.DUPONT@ecosup.fr", null);

        StudentDTO updated = studentService.update(1L, dto);

        assertThat(updated.getEmail()).isEqualTo("alice.dupont@ecosup.fr");
        verify(studentRepository, never()).existsByEmail(anyString());
    }
}
