
package com.edumanage.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.edumanage.entity.Task;

@Repository
public interface TaskRepository extends JpaRepository<Task, Integer> {

    List<Task> findByBatchBatchId(int batchId);

    List<Task> findByTrainerTrainerId(int trainerId);

    boolean existsByBatchBatchId(int batchId);
}
