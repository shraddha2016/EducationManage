
package com.edumanage.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.edumanage.entity.Batch;

public interface BatchRepository extends JpaRepository<Batch, Integer> {

    boolean existsByBatchName(String batchName);

    List<Batch> findByTrainer_TrainerId(int trainerId);
}
