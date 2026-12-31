
package com.edumanage.controller;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.edumanage.entity.Student;
import com.edumanage.entity.Attendance;
import com.edumanage.entity.Task;
import com.edumanage.entity.TaskSubmission;

import com.edumanage.repository.StudentRepository;
import com.edumanage.repository.AttendanceRepository;
import com.edumanage.repository.TaskRepository;
import com.edumanage.repository.TaskSubmissionRepository;

import com.edumanage.service.StudentService;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/student")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private TaskSubmissionRepository submissionRepository;

    @PostMapping("/add")
    public Student addStudent(@Valid @RequestBody Student student) {
        return studentService.addStudent(student);
    }

    @GetMapping("/all")
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    @PutMapping("/update/{id}")
    public Student updateStudent(@PathVariable int id, @RequestBody Student student) {
        return studentService.updateStudent(id, student);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteStudent(@PathVariable int id) {

        try {
            studentService.deleteStudent(id);
            return ResponseEntity.ok("Student deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestParam String semail,
            @RequestParam String spassword,
            HttpSession session) {

        Student student = studentRepository.findBySemail(semail);

        if (student == null ||
                !passwordEncoder.matches(spassword, student.getSpassword())) {
            return ResponseEntity.status(401).body("Invalid email or password");
        }

        session.setAttribute("userId", student.getSid());
        session.setAttribute("userEmail", student.getSemail());
        session.setAttribute("userRole", "STUDENT");

        return ResponseEntity.ok(student);
    }

    @PutMapping("/assign/{studentId}/{batchId}")
    public Student assignStudentToBatch(
            @PathVariable int studentId,
            @PathVariable int batchId) {

        return studentService.assignStudentToBatch(studentId, batchId);
    }

    @PutMapping("/remove-batch/{studentId}")
    public Student removeStudentFromBatch(@PathVariable int studentId) {
        return studentService.removeStudentFromBatch(studentId);
    }

    
    @GetMapping("/batch-details/{sid}")
    public ResponseEntity<?> getStudentBatchDetails(@PathVariable int sid) {

        Student student = studentRepository.findById(sid)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (student.getBatch() == null) {
            return ResponseEntity.ok(null);
        }

        return ResponseEntity.ok(student.getBatch());
    }
    
    
    
    
    
    // Student Dashboard
    @GetMapping("/dashboard/{sid}")
    public ResponseEntity<?> getStudentDashboard(@PathVariable int sid) {

        Student student = studentRepository.findById(sid)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<Attendance> attendanceList =
                attendanceRepository.findByStudentSid(sid);

        long presentCount = attendanceList.stream()
                .filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus()))
                .count();

        double attendancePercentage = 0;

        if (!attendanceList.isEmpty()) {
            attendancePercentage =
                    Math.round((presentCount * 100.0) / attendanceList.size());
        }

        List<Task> tasks = List.of();

        if (student.getBatch() != null) {
            tasks = taskRepository.findByBatchBatchId(
                    student.getBatch().getBatchId());
        }

        List<TaskSubmission> submissions =
                submissionRepository.findByStudentSid(sid);

        Set<Integer> submittedTaskIds = new HashSet<>();

        for (TaskSubmission submission : submissions) {
            if (submission.getTask() != null) {
                submittedTaskIds.add(submission.getTask().getTaskId());
            }
        }

        long pendingSubmissions = tasks.stream()
                .filter(task -> !submittedTaskIds.contains(task.getTaskId()))
                .count();

        Map<String, Object> dashboard = new HashMap<>();

        dashboard.put("studentName", student.getSname());
        dashboard.put("email", student.getSemail());
        dashboard.put("batchName",
                student.getBatch() != null
                        ? student.getBatch().getBatchName()
                        : "Not Assigned");

        dashboard.put("attendancePercentage", attendancePercentage);
        dashboard.put("assignedTasks", tasks.size());
        dashboard.put("pendingSubmissions", pendingSubmissions);

        return ResponseEntity.ok(dashboard);
    }
    
    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok("Student logged out successfully");
    }
}
