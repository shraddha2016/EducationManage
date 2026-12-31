
package com.edumanage.Dao;

import java.util.UUID;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.edumanage.entity.Trainer;
import com.edumanage.repository.TrainerRepository;
import com.edumanage.repository.BatchRepository;
import com.edumanage.repository.TaskRepository;
import com.edumanage.repository.AttendanceRepository;
import com.edumanage.service.TrainerService;
import com.edumanage.service.EmailService;

@Service
public class TrainerDao implements TrainerService {

    @Autowired
    private TrainerRepository trainerRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @Override
    public Trainer addTrainer(Trainer trainer) {

        if (trainerRepository.existsByEmail(trainer.getEmail())) {
            throw new RuntimeException("Trainer email already exists");
        }

        String generatedPassword = UUID.randomUUID()
                .toString()
                .substring(0, 8);

        trainer.setPassword(
                passwordEncoder.encode(generatedPassword)
        );

        Trainer savedTrainer = trainerRepository.save(trainer);

        emailService.sendCredentials(
                savedTrainer.getEmail(),
                savedTrainer.getName(),
                generatedPassword
        );

        return savedTrainer;
    }

    @Override
    public List<Trainer> getAllTrainers() {
        return trainerRepository.findAll();
    }

    @Override
    public Trainer updateTrainer(int trainerId, Trainer trainer) {

        Trainer existingTrainer = trainerRepository.findById(trainerId)
                .orElseThrow(() -> new RuntimeException("Trainer not found"));

        existingTrainer.setName(trainer.getName());
        existingTrainer.setEmail(trainer.getEmail());
        existingTrainer.setPhone(trainer.getPhone());
        existingTrainer.setSpecialization(trainer.getSpecialization());
        existingTrainer.setStatus(trainer.getStatus());

        if (trainer.getPassword() != null
                && !trainer.getPassword().isBlank()) {

            existingTrainer.setPassword(
                    passwordEncoder.encode(trainer.getPassword())
            );
        }

        return trainerRepository.save(existingTrainer);
    }

    @Override
    public void deleteTrainer(int trainerId) {

        Trainer trainer = trainerRepository.findById(trainerId)
                .orElseThrow(() -> new RuntimeException("Trainer not found"));

        if (!batchRepository.findByTrainer_TrainerId(trainerId).isEmpty()) {
            throw new RuntimeException(
                    "Cannot delete trainer. Batches are assigned to this trainer.");
        }

        if (!taskRepository.findByTrainerTrainerId(trainerId).isEmpty()) {
            throw new RuntimeException(
                    "Cannot delete trainer. Tasks are assigned to this trainer.");
        }

        if (!attendanceRepository.findByTrainerTrainerId(trainerId).isEmpty()) {
            throw new RuntimeException(
                    "Cannot delete trainer. Attendance records exist.");
        }

        trainerRepository.delete(trainer);
    }
}
