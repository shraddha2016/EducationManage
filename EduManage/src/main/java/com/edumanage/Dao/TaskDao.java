
package com.edumanage.Dao;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.edumanage.entity.*;
import com.edumanage.repository.*;
import com.edumanage.service.TaskService;

@Service
public class TaskDao implements TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private TrainerRepository trainerRepository;

    @Override
    public Task assignTask(Task task) {

        Batch batch = batchRepository.findById(
                task.getBatch().getBatchId())
                .orElseThrow(() ->
                new RuntimeException("Batch not found"));

        Trainer trainer = trainerRepository.findById(
                task.getTrainer().getTrainerId())
                .orElseThrow(() ->
                new RuntimeException("Trainer not found"));

        // Check batch belongs to this trainer
        if (batch.getTrainer() == null ||
                batch.getTrainer().getTrainerId() != trainer.getTrainerId()) {
            throw new RuntimeException(
                    "You can assign tasks only to your own batches");
        }

        if (task.getDueDate() == null) {
            throw new RuntimeException("Due date is required");
        }

        LocalDate today = LocalDate.now();

        if (task.getDueDate().isBefore(today)) {
            throw new RuntimeException("Due date cannot be in the past");
        }

        task.setBatch(batch);
        task.setTrainer(trainer);
        task.setAssignedDate(today);
        task.setStatus("ASSIGNED");

        return taskRepository.save(task);
    }

    @Override
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    @Override
    public List<Task> getTasksByBatch(int batchId) {
        return taskRepository.findByBatchBatchId(batchId);
    }

    @Override
    public List<Task> getTasksByTrainer(int trainerId) {
        return taskRepository.findByTrainerTrainerId(trainerId);
    }

    @Override
    public Task updateTask(int taskId, Task task) {

        Task existing = taskRepository.findById(taskId)
                .orElseThrow(() ->
                new RuntimeException("Task not found"));

        existing.setTaskTitle(task.getTaskTitle());
        existing.setTaskDescription(task.getTaskDescription());
        existing.setDueDate(task.getDueDate());

        return taskRepository.save(existing);
    }

    @Override
    public void deleteTask(int taskId) {

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                new RuntimeException("Task not found"));

        taskRepository.delete(task);
    }
}
