package com.edumanage.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.edumanage.entity.Task;
import com.edumanage.service.TaskService;

@RestController
@RequestMapping("/task")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @PostMapping("/assign")
    public Task assignTask(@RequestBody Task task) {
        return taskService.assignTask(task);
    }

    @GetMapping("/all")
    public List<Task> getAllTasks() {
        return taskService.getAllTasks();
    }

    @GetMapping("/batch/{batchId}")
    public List<Task> getTasksByBatch(
            @PathVariable int batchId) {
        return taskService.getTasksByBatch(batchId);
    }

    @GetMapping("/trainer/{trainerId}")
    public List<Task> getTasksByTrainer(
            @PathVariable int trainerId) {
        return taskService.getTasksByTrainer(trainerId);
    }

    @PutMapping("/update/{taskId}")
    public Task updateTask(
            @PathVariable int taskId,
            @RequestBody Task task) {
        return taskService.updateTask(taskId, task);
    }

    @DeleteMapping("/delete/{taskId}")
    public String deleteTask(@PathVariable int taskId) {
        taskService.deleteTask(taskId);
        return "Task deleted successfully";
    }
}