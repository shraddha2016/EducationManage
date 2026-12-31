
package com.edumanage.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.edumanage.entity.Batch;
import com.edumanage.repository.BatchRepository;
import com.edumanage.service.BatchService;

@RestController
@RequestMapping("/batch")
@CrossOrigin(origins = "http://localhost:5173")
public class BatchController {

    @Autowired
    private BatchService batchService;

    @Autowired
    private BatchRepository batchRepository;

    @PostMapping("/add")
    public Batch addBatch(@RequestBody Batch batch) {
        return batchService.addBatch(batch);
    }

    @GetMapping("/all")
    public List<Batch> getAllBatches() {
        return batchService.getAllBatches();
    }

    @GetMapping("/trainer/{trainerId}")
    public List<Batch> getTrainerBatches(
            @PathVariable int trainerId) {
        return batchRepository.findByTrainer_TrainerId(trainerId);
    }

    @PutMapping("/update/{batchId}")
    public Batch updateBatch(
            @PathVariable("batchId") int batchId,
            @RequestBody Batch batch) {
        return batchService.updateBatch(batchId, batch);
    }

    @DeleteMapping("/delete/{batchId}")
    public ResponseEntity<String> deleteBatch(
            @PathVariable("batchId") int batchId) {

        try {
            batchService.deleteBatch(batchId);
            return ResponseEntity.ok("Batch deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
