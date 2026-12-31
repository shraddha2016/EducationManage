
package com.edumanage.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.edumanage.entity.Student;
import com.edumanage.entity.Trainer;
import com.edumanage.entity.User;
import com.edumanage.repository.StudentRepository;
import com.edumanage.repository.TrainerRepository;
import com.edumanage.repository.UserRepository;

@Component
public class PasswordMigration implements CommandLineRunner {

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private TrainerRepository trainerRepository;

    @Autowired
    private UserRepository userRepository;

    private String encryptIfNeeded(String password) {

        if (password == null || password.isBlank()) {
            return password;
        }

        if (password.startsWith("$2a$")
                || password.startsWith("$2b$")
                || password.startsWith("$2y$")) {
            return password;
        }

        return passwordEncoder.encode(password);
    }

    @Override
    public void run(String... args) {

        List<Student> students = studentRepository.findAll();

        for (Student student : students) {
            student.setSpassword(
                    encryptIfNeeded(student.getSpassword())
            );
        }

        for (Student student : students) {

            if (student.getSname() == null ||
                student.getSname().isBlank()) {
                continue;
            }

            student.setSpassword(
                    encryptIfNeeded(student.getSpassword())
            );
        }

        studentRepository.saveAll(
            students.stream()
                .filter(s -> s.getSname() != null && !s.getSname().isBlank())
                .toList()
        );

        List<Trainer> trainers = trainerRepository.findAll();

        for (Trainer trainer : trainers) {
            trainer.setPassword(
                    encryptIfNeeded(trainer.getPassword())
            );
        }

        trainerRepository.saveAll(trainers);

        List<User> users = userRepository.findAll();

        for (User user : users) {
            user.setPassword(
                    encryptIfNeeded(user.getPassword())
            );
        }

        userRepository.saveAll(users);

        System.out.println("All existing passwords secured with BCrypt!");
    }
}
