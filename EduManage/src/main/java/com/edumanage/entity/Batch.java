package com.edumanage.entity;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;


@Entity
public class Batch 
{
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private int batchId;
  
  private String batchName;
  private String courseName;
  private String timing;
  private String status;
  
  public int getBatchId() {
	return batchId;
  }
  public void setBatchId(int batchId) {
	this.batchId = batchId;
  }
  public String getBatchName() {
	return batchName;
  }
  public void setBatchName(String batchName) {
	this.batchName = batchName;
  }
  public String getCourseName() {
	return courseName;
  }
  public void setCourseName(String courseName) {
	this.courseName = courseName;
  }
  public String getTiming() {
	return timing;
  }
  public void setTiming(String timing) {
	this.timing = timing;
  }
  public String getStatus() {
	return status;
  }
  public void setStatus(String status) {
	this.status = status;
  }
  
  
  @ManyToOne
  @JoinColumn(name = "trainer_id")
  private Trainer trainer;

  public Trainer getTrainer() {
      return trainer;
  }

  public void setTrainer(Trainer trainer) {
      this.trainer = trainer;
  }
  
  
  @JsonIgnoreProperties("batch")
  @OneToMany(mappedBy = "batch")
  private List<Student> students;

  
  public List<Student> getStudents() {
      return students;
  }

  public void setStudents(List<Student> students) {
      this.students = students;
  }
  
  
  
	
	
	
	
	
	
}
