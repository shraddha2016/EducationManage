
package com.edumanage.Dao;

import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.edumanage.entity.Batch;
import com.edumanage.entity.Student;
import com.edumanage.repository.BatchRepository;
import com.edumanage.repository.StudentRepository;
import com.edumanage.repository.AttendanceRepository;
import com.edumanage.repository.TaskSubmissionRepository;
import com.edumanage.service.StudentService;
import com.edumanage.service.EmailService;

@Service
public class StudentDao implements StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private TaskSubmissionRepository taskSubmissionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @Override
    public Student addStudent(Student student) {

        if (studentRepository.existsBySemail(student.getSemail())) {
            throw new RuntimeException("Student email already exists");
        }

        String generatedPassword = UUID.randomUUID()
                .toString()
                .substring(0, 8);

        student.setSpassword(passwordEncoder.encode(generatedPassword));

        Student savedStudent = studentRepository.save(student);

        emailService.sendCredentials(
                savedStudent.getSemail(),
                savedStudent.getSname(),
                generatedPassword
        );

        return savedStudent;
    }

    @Override
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Override
    public Student updateStudent(int id, Student student) {

        Student existingStudent = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        existingStudent.setSname(student.getSname());
        existingStudent.setSphone(student.getSphone());
        existingStudent.setScourse(student.getScourse());
        existingStudent.setStatus(student.getStatus());
        existingStudent.setSemail(student.getSemail());

        if (student.getSpassword() != null
                && !student.getSpassword().isBlank()) {

            existingStudent.setSpassword(
                    passwordEncoder.encode(student.getSpassword())
            );
        }

        return studentRepository.save(existingStudent);
    }

    @Override
    public void deleteStudent(int id) {

        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (attendanceRepository.existsByStudentSid(id)) {
            throw new RuntimeException(
                    "Cannot delete student. Attendance records exist.");
        }

        if (taskSubmissionRepository.existsByStudentSid(id)) {
            throw new RuntimeException(
                    "Cannot delete student. Task submissions exist.");
        }

        studentRepository.delete(student);
    }

    @Override
    public Student assignStudentToBatch(int studentId, int batchId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        if (student.getBatch() != null) {
            throw new RuntimeException("Student is already assigned to a batch");
        }

        student.setBatch(batch);

        return studentRepository.save(student);
    }

    @Override
    public Student removeStudentFromBatch(int studentId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        student.setBatch(null);

        return studentRepository.save(student);
    }
}
