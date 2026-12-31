
package com.edumanage.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.edumanage.entity.Batch;
import com.edumanage.entity.Task;
import com.edumanage.entity.TaskSubmission;
import com.edumanage.entity.Trainer;
import com.edumanage.repository.BatchRepository;
import com.edumanage.repository.TaskRepository;
import com.edumanage.repository.TaskSubmissionRepository;
import com.edumanage.repository.TrainerRepository;
import com.edumanage.service.TrainerService;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/trainer")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TrainerController {

    @Autowired
    private TrainerService trainerService;

    @Autowired
    private TrainerRepository trainerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private TaskSubmissionRepository submissionRepository;

    @PostMapping("/add")
    public Trainer addTrainer(@Valid @RequestBody Trainer trainer) {
        return trainerService.addTrainer(trainer);
    }

    @GetMapping("/all")
    public List<Trainer> getAllTrainers() {
        return trainerService.getAllTrainers();
    }

    @PutMapping("/update/{trainerId}")
    public Trainer updateTrainer(
            @PathVariable int trainerId,
            @RequestBody Trainer trainer) {
        return trainerService.updateTrainer(trainerId, trainer);
    }

    @DeleteMapping("/delete/{trainerId}")
    public String deleteTrainer(@PathVariable int trainerId) {
        trainerService.deleteTrainer(trainerId);
        return "Trainer deleted successfully";
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestParam String email,
            @RequestParam String password,
            HttpSession session) {

        Trainer trainer = trainerRepository.findByEmail(email);

        if (trainer == null ||
                !passwordEncoder.matches(password, trainer.getPassword())) {
            return ResponseEntity.status(401).body("Invalid email or password");
        }

        session.setAttribute("userId", trainer.getTrainerId());
        session.setAttribute("userEmail", trainer.getEmail());
        session.setAttribute("userRole", "TRAINER");

        return ResponseEntity.ok(trainer);
    }   
    
    @GetMapping("/dashboard/{trainerId}")
    public ResponseEntity<?> getTrainerDashboard(
            @PathVariable int trainerId) {

        Trainer trainer = trainerRepository.findById(trainerId)
                .orElseThrow(() -> new RuntimeException("Trainer not found"));

        List<Batch> batches =
                batchRepository.findByTrainer_TrainerId(trainerId);

        List<Task> tasks =
                taskRepository.findByTrainerTrainerId(trainerId);

        List<TaskSubmission> pendingSubmissions =
        	    submissionRepository.findByTask_Trainer_TrainerIdAndStatusIgnoreCase(trainerId, "SUBMITTED");

        int totalStudents = batches.stream()
                .mapToInt(batch -> batch.getStudents() == null
                        ? 0 : batch.getStudents().size())
                .sum();

        Map<String, Object> dashboard = new HashMap<>();

        dashboard.put("trainerName", trainer.getName());
        dashboard.put("email", trainer.getEmail());
        dashboard.put("totalBatches", batches.size());
        dashboard.put("totalStudents", totalStudents);
        dashboard.put("assignedTasks", tasks.size());
        dashboard.put("pendingSubmissions", pendingSubmissions.size());

        return ResponseEntity.ok(dashboard);
    }
    
    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok("Trainer logged out successfully");
    }
}
