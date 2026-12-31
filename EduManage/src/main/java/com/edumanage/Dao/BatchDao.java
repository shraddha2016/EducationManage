
package com.edumanage.Dao;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.edumanage.entity.Batch;
import com.edumanage.entity.Trainer;
import com.edumanage.repository.BatchRepository;
import com.edumanage.repository.TrainerRepository;
import com.edumanage.repository.StudentRepository;
import com.edumanage.repository.AttendanceRepository;
import com.edumanage.repository.TaskRepository;
import com.edumanage.service.BatchService;

@Service
public class BatchDao implements BatchService {

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private TrainerRepository trainerRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public Batch addBatch(Batch batch) {

        if (batchRepository.existsByBatchName(batch.getBatchName())) {
            throw new RuntimeException("Batch name already exists");
        }

        return batchRepository.save(batch);
    }

    @Override
    public List<Batch> getAllBatches() {
        return batchRepository.findAll();
    }

    @Override
    public Batch updateBatch(int batchId, Batch batch) {

        Batch existingBatch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        existingBatch.setBatchName(batch.getBatchName());
        existingBatch.setCourseName(batch.getCourseName());
        existingBatch.setTiming(batch.getTiming());
        existingBatch.setStatus(batch.getStatus());

        if (batch.getTrainer() != null) {

            int trainerId = batch.getTrainer().getTrainerId();

            Trainer trainer = trainerRepository.findById(trainerId)
                    .orElseThrow(() -> new RuntimeException("Trainer not found"));

            existingBatch.setTrainer(trainer);
        }

        return batchRepository.save(existingBatch);
    }

    @Override
    public void deleteBatch(int batchId) {

        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        if (studentRepository.existsByBatchBatchId(batchId)) {
            throw new RuntimeException(
                    "Cannot delete batch. Students are assigned to this batch.");
        }

        if (attendanceRepository.existsByBatchBatchId(batchId)) {
            throw new RuntimeException(
                    "Cannot delete batch. Attendance records exist.");
        }

        if (taskRepository.existsByBatchBatchId(batchId)) {
            throw new RuntimeException(
                    "Cannot delete batch. Tasks are assigned to this batch.");
        }

        batchRepository.delete(batch);
    }
}
