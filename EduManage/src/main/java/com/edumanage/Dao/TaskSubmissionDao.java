
package com.edumanage.Dao;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.edumanage.entity.*;
import com.edumanage.repository.*;
import com.edumanage.service.TaskSubmissionService;

@Service
public class TaskSubmissionDao implements TaskSubmissionService {

    @Autowired
    private TaskSubmissionRepository submissionRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Override
    public TaskSubmission submitTask(TaskSubmission submission) {

        Task task = taskRepository.findById(
                submission.getTask().getTaskId())
                .orElseThrow(() ->
                new RuntimeException("Task not found"));

        Student student = studentRepository.findById(
                submission.getStudent().getSid())
                .orElseThrow(() ->
                new RuntimeException("Student not found"));

        if (student.getBatch().getBatchId()
                != task.getBatch().getBatchId()) {
            throw new RuntimeException("Student does not belong to this batch");
        }

        if (task.getDueDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Submission deadline has passed");
        }

        List<TaskSubmission> existing =
                submissionRepository.findByTaskTaskId(task.getTaskId());

        for (TaskSubmission s : existing) {
            if (s.getStudent().getSid() == student.getSid()) {
                throw new RuntimeException("Task already submitted");
            }
        }

        submission.setTask(task);
        submission.setStudent(student);
        submission.setSubmissionDate(LocalDate.now());
        submission.setStatus("SUBMITTED");
        submission.setMarks(0);

        return submissionRepository.save(submission);
    }

    @Override
    public List<TaskSubmission> getAllSubmissions() {
        return submissionRepository.findAll();
    }

    @Override
    public List<TaskSubmission> getSubmissionsByStudent(int sid) {
        return submissionRepository.findByStudentSid(sid);
    }

    @Override
    public List<TaskSubmission> getSubmissionsByTask(int taskId) {
        return submissionRepository.findByTaskTaskId(taskId);
    }

    @Override
    public TaskSubmission gradeSubmission(
            int submissionId, TaskSubmission submission) {

        TaskSubmission existing =
                submissionRepository.findById(submissionId)
                .orElseThrow(() ->
                new RuntimeException("Submission not found"));

        if (submission.getMarks() < 0 || submission.getMarks() > 100) {
            throw new RuntimeException("Marks must be between 0 and 100");
        }

        existing.setMarks(submission.getMarks());
        existing.setFeedback(submission.getFeedback());
        existing.setStatus("GRADED");

        return submissionRepository.save(existing);
    }

    @Override
    public List<TaskSubmission> getSubmissionsByTrainer(int trainerId) {
        return submissionRepository.findSubmissionsByTrainerId(trainerId);
    }
}
