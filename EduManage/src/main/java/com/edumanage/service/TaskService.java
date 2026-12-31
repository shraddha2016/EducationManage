package com.edumanage.service;

import java.util.List;

import com.edumanage.entity.Task;

public interface TaskService {

    Task assignTask(Task task);

    List<Task> getAllTasks();

    List<Task> getTasksByBatch(int batchId);

    List<Task> getTasksByTrainer(int trainerId);

    Task updateTask(int taskId, Task task);

    void deleteTask(int taskId);
}