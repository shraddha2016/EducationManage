
package com.edumanage.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.edumanage.entity.Attendance;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Integer> {

    List<Attendance> findByAttendanceDate(LocalDate attendanceDate);

    List<Attendance> findByStudentSid(int sid);

    List<Attendance> findByBatchBatchId(int batchId);

    List<Attendance> findByTrainerTrainerId(int trainerId);

    List<Attendance> findByAttendanceDateBetween(
            LocalDate startDate, LocalDate endDate);

    boolean existsByStudentSidAndAttendanceDate(int sid, LocalDate attendanceDate);

    boolean existsByBatchBatchId(int batchId);

    boolean existsByStudentSid(int sid);
}


