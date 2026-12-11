package com.ecosup.projet.config;

import com.ecosup.projet.entity.Student;
import com.ecosup.projet.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

/**
 * Insère quelques étudiants au premier démarrage pour pouvoir tester
 * le frontend immediatement. Ne fait rien si la base contient déjà des données.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final StudentRepository studentRepository;

    public DataInitializer(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @Override
    public void run(String... args) {
        if (studentRepository.count() > 0) {
            return;
        }

        studentRepository.saveAll(List.of(
                new Student("Alice", "Dupont", "alice.dupont@ecosup.fr", LocalDate.of(2002, 4, 12)),
                new Student("Bob", "Martin", "bob.martin@ecosup.fr", LocalDate.of(2001, 11, 3)),
                new Student("Fatou", "Diallo", "fatou.diallo@ecosup.fr", LocalDate.of(2003, 6, 25))
        ));
    }
}
