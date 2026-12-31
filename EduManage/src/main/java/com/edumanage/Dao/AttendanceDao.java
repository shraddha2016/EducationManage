
package com.edumanage.Dao;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.edumanage.entity.Attendance;
import com.edumanage.entity.Batch;
import com.edumanage.entity.Student;
import com.edumanage.entity.Trainer;
import com.edumanage.repository.AttendanceRepository;
import com.edumanage.repository.BatchRepository;
import com.edumanage.repository.StudentRepository;
import com.edumanage.repository.TrainerRepository;
import com.edumanage.service.AttendanceService;

@Service
public class AttendanceDao implements AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;
    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private TrainerRepository trainerRepository;    

    @Override
    public Attendance markAttendance(Attendance attendance) {

        if (attendance.getStudent() == null ||
            attendance.getBatch() == null ||
            attendance.getTrainer() == null) {

            throw new RuntimeException("Student, Batch and Trainer are required");
        }

        Student student = studentRepository.findById(
            attendance.getStudent().getSid()
        ).orElseThrow(() -> new RuntimeException("Student not found"));

        Batch batch = batchRepository.findById(
            attendance.getBatch().getBatchId()
        ).orElseThrow(() -> new RuntimeException("Batch not found"));

        Trainer trainer = trainerRepository.findById(
            attendance.getTrainer().getTrainerId()
        ).orElseThrow(() -> new RuntimeException("Trainer not found"));

        if (attendance.getAttendanceDate() == null) {
            attendance.setAttendanceDate(LocalDate.now());
        }

        String status = attendance.getStatus();

        if (status == null ||
            !(status.equalsIgnoreCase("PRESENT") ||
              status.equalsIgnoreCase("ABSENT") ||
              status.equalsIgnoreCase("LATE"))) {

            throw new RuntimeException("Invalid attendance status");
        }

        boolean exists = attendanceRepository
            .existsByStudentSidAndAttendanceDate(
                student.getSid(),
                attendance.getAttendanceDate()
            );

        if (exists) {
            throw new RuntimeException("Attendance already marked");
        }

        attendance.setStudent(student);
        attendance.setBatch(batch);
        attendance.setTrainer(trainer);
        attendance.setStatus(status.toUpperCase());

        return attendanceRepository.save(attendance);
    }

    @Override
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    @Override
    public List<Attendance> getStudentAttendance(int sid) {
        return attendanceRepository.findByStudentSid(sid);
    }

    @Override
    public List<Attendance> getBatchAttendance(int batchId) {
        return attendanceRepository.findByBatchBatchId(batchId);
    }

    @Override
    public List<Attendance> getTrainerAttendance(int trainerId) {
        return attendanceRepository.findByTrainerTrainerId(trainerId);
    }

    @Override
    public List<Attendance> getDailyAttendance(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date);
    }

    @Override
    public List<Attendance> getAttendanceBetween(
            LocalDate startDate, LocalDate endDate) {

        return attendanceRepository.findByAttendanceDateBetween(
            startDate, endDate);
    }

    @Override
    public Attendance updateAttendance(int attendanceId, Attendance attendance) {

        Attendance existing = attendanceRepository.findById(attendanceId)
                .orElseThrow(() -> new RuntimeException("Attendance not found"));

        existing.setStatus(attendance.getStatus().toUpperCase());

        return attendanceRepository.save(existing);
    }
}
