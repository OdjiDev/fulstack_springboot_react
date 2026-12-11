package com.ecosup.projet.service;

import com.ecosup.projet.dto.StudentDTO;
import com.ecosup.projet.entity.Student;
import com.ecosup.projet.exception.DuplicateEmailException;
import com.ecosup.projet.exception.ResourceNotFoundException;
import com.ecosup.projet.mapper.StudentMapper;
import com.ecosup.projet.repository.StudentRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

/**
 * Règles métier de la verticale Student.
 *
 * À noter pour les étudiants : le contrôleur ne fait AUCUN traitement,
 * il délègue tout au service (validation métier, normalisation, unicité).
 */
@Service
@Transactional(readOnly = true)
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<StudentDTO> findAll() {
        Sort sort = Sort.by(
                Sort.Order.asc("lastName"),
                Sort.Order.asc("firstName")
        );
        return studentRepository.findAll(sort)
                .stream()
                .map(StudentMapper::toDto)
                .toList();
    }

    public StudentDTO findById(Long id) {
        return StudentMapper.toDto(getStudentOrThrow(id));
    }

    @Transactional
    public StudentDTO create(StudentDTO dto) {
        String email = normalizeEmail(dto.getEmail());
        if (studentRepository.existsByEmail(email)) {
            throw new DuplicateEmailException(email);
        }

        Student student = StudentMapper.toEntity(dto);
        student.setEmail(email);
        Student saved = studentRepository.save(student);
        return StudentMapper.toDto(saved);
    }

    @Transactional
    public StudentDTO update(Long id, StudentDTO dto) {
        Student student = getStudentOrThrow(id);
        String email = normalizeEmail(dto.getEmail());

        // L'email peut rester identique : dans ce cas, ce n'est pas un doublon.
        if (!student.getEmail().equals(email) && studentRepository.existsByEmail(email)) {
            throw new DuplicateEmailException(email);
        }

        StudentMapper.copyToEntity(dto, student);
        student.setEmail(email);
        Student saved = studentRepository.save(student);
        return StudentMapper.toDto(saved);
    }

    @Transactional
    public void delete(Long id) {
        Student student = getStudentOrThrow(id);
        studentRepository.delete(student);
    }

    private Student getStudentOrThrow(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Étudiant introuvable avec l'id " + id));
    }

    /**
     * Règle du dictionnaire de données : l'email est stocké en minuscules.
     */
    private String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }
}
