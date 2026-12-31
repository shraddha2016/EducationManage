
package com.edumanage.service;

import java.util.List;

import com.edumanage.entity.TaskSubmission;

public interface TaskSubmissionService {

    TaskSubmission submitTask(TaskSubmission submission);

    List<TaskSubmission> getAllSubmissions();

    List<TaskSubmission> getSubmissionsByStudent(int sid);

    List<TaskSubmission> getSubmissionsByTask(int taskId);

    // Get submissions for a particular trainer
    List<TaskSubmission> getSubmissionsByTrainer(int trainerId);

    TaskSubmission gradeSubmission(
            int submissionId, TaskSubmission submission);
}
