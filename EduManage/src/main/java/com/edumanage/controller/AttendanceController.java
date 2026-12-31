
package com.edumanage.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.edumanage.entity.Attendance;
import com.edumanage.service.AttendanceService;

@RestController
@RequestMapping("/attendance")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @PostMapping("/mark")
    public Attendance markAttendance(@RequestBody Attendance attendance) {
        return attendanceService.markAttendance(attendance);
    }

    @GetMapping("/all")
    public List<Attendance> getAllAttendance() {
        return attendanceService.getAllAttendance();
    }

    @GetMapping("/student/{sid}")
    public List<Attendance> getStudentAttendance(@PathVariable int sid) {
        return attendanceService.getStudentAttendance(sid);
    }

    @GetMapping("/batch/{batchId}")
    public List<Attendance> getBatchAttendance(@PathVariable int batchId) {
        return attendanceService.getBatchAttendance(batchId);
    }

    @GetMapping("/trainer/{trainerId}")
    public List<Attendance> getTrainerAttendance(@PathVariable int trainerId) {
        return attendanceService.getTrainerAttendance(trainerId);
    }

    @GetMapping("/daily")
    public List<Attendance> getDailyAttendance(@RequestParam LocalDate date) {
        return attendanceService.getDailyAttendance(date);
    }

    @GetMapping("/report")
    public List<Attendance> getAttendanceReport(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {

        return attendanceService.getAttendanceBetween(startDate, endDate);
    }
    
    @PutMapping("/update/{attendanceId}")
    public Attendance updateAttendance(
            @PathVariable int attendanceId,
            @RequestBody Attendance attendance) {

        return attendanceService.updateAttendance(attendanceId, attendance);
    }
}
