package com.edumanage.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.edumanage.entity.Student;

public interface StudentRepository extends JpaRepository<Student, Integer> {

    boolean existsBySemail(String semail);

    Student findBySemail(String semail);
    boolean existsByBatchBatchId(int batchId);

}