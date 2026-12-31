package com.edumanage.service;

import java.util.List;

import com.edumanage.entity.Student;

public interface StudentService 
{

	Student addStudent(Student student);
	 List <Student> getAllStudents();
	 Student updateStudent (int id ,Student student);
	 void deleteStudent(int id);

    // Assign Student to Batch
    Student assignStudentToBatch(int studentId, int batchId);

    // Remove Student from Batch
    Student removeStudentFromBatch(int studentId);
}

	

