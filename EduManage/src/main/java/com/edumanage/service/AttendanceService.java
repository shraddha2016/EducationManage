
package com.edumanage.service;

import java.time.LocalDate;
import java.util.List;

import com.edumanage.entity.Attendance;

public interface AttendanceService {

    Attendance markAttendance(Attendance attendance);

    List<Attendance> getAllAttendance();

    List<Attendance> getStudentAttendance(int sid);

    List<Attendance> getBatchAttendance(int batchId);

    List<Attendance> getTrainerAttendance(int trainerId);

    List<Attendance> getDailyAttendance(LocalDate date);

    List<Attendance> getAttendanceBetween(
            LocalDate startDate, LocalDate endDate);
    Attendance updateAttendance(int attendanceId, Attendance attendance);
    
}
