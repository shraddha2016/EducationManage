
package com.edumanage.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.edumanage.entity.TaskSubmission;
import com.edumanage.service.TaskSubmissionService;

@RestController
@RequestMapping("/submission")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class TaskSubmissionController {

    @Autowired
    private TaskSubmissionService submissionService;

    @PostMapping("/submit")
    public TaskSubmission submitTask(@RequestBody TaskSubmission submission) {
        return submissionService.submitTask(submission);
    }

    @GetMapping("/all")
    public List<TaskSubmission> getAllSubmissions() {
        return submissionService.getAllSubmissions();
    }

    @GetMapping("/student/{sid}")
    public List<TaskSubmission> getSubmissionsByStudent(@PathVariable int sid) {
        return submissionService.getSubmissionsByStudent(sid);
    }

    @GetMapping("/task/{taskId}")
    public List<TaskSubmission> getSubmissionsByTask(@PathVariable int taskId) {
        return submissionService.getSubmissionsByTask(taskId);
    }

    // Get submissions belonging to logged-in trainer's tasks
    @GetMapping("/trainer/{trainerId}")
    public List<TaskSubmission> getSubmissionsByTrainer(
            @PathVariable int trainerId) {
        return submissionService.getSubmissionsByTrainer(trainerId);
    }

    // Save marks and feedback
    @PutMapping("/grade/{submissionId}")
    public TaskSubmission gradeSubmission(
            @PathVariable int submissionId,
            @RequestBody TaskSubmission submission) {
        return submissionService.gradeSubmission(submissionId, submission);
    }
}
