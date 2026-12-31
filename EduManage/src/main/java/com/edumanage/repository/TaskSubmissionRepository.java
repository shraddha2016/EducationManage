
package com.edumanage.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.edumanage.entity.TaskSubmission;

@Repository
public interface TaskSubmissionRepository
        extends JpaRepository<TaskSubmission, Integer> {

    List<TaskSubmission> findByStudentSid(int sid);

    List<TaskSubmission> findByTaskTaskId(int taskId);

    // Get all submissions assigned to a particular trainer
    List<TaskSubmission> findByTask_Trainer_TrainerId(int trainerId);

    // Get submitted tasks which are not yet graded
    List<TaskSubmission> findByTask_Trainer_TrainerIdAndStatusIgnoreCase(
            int trainerId, String status);
    boolean existsByStudentSid(int sid);

@Query("SELECT s FROM TaskSubmission s WHERE s.task.trainer.trainerId = :trainerId")
List<TaskSubmission> findSubmissionsByTrainerId(
        @Param("trainerId") int trainerId);


}
