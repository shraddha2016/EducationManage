
package com.edumanage.entity;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;

@Entity
public class Trainer {

	  @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    @Column(name = "id")
	    private int trainerId;
	  
	  @NotBlank(message = "Trainer name is required")
	    private String name;
	    @NotBlank(message = "Trainer email is required")
		  @Email(message = "Enter valid trainer email")
	    private String email;
	    
	    @JsonIgnore
	    private String password;

	   @NotBlank(message = "Phone number is required")
	    private String phone;

		@NotBlank(message = "Specialization is required")
	    private String specialization;
	    private String status;
	    
		public int getTrainerId() {
			return trainerId;
		}
		public void setTrainerId(int trainerId) {
			this.trainerId = trainerId;
		}
		public String getName() {
			return name;
		}
		public void setName(String name) {
			this.name = name;
		}
		public String getEmail() {
			return email;
		}
		public void setEmail(String email) {
			this.email = email;
		}
		public String getPassword() {
		    return password;
		}

		public void setPassword(String password) {
		    this.password = password;
		}
		
		public String getPhone() {
			return phone;
		}
		public void setPhone(String phone) {
			this.phone = phone;
		}
		public String getSpecialization() {
			return specialization;
		}
		public void setSpecialization(String specialization) {
			this.specialization = specialization;
		}
		public String getStatus() {
			return status;
		}
		public void setStatus(String status) {
			this.status = status;
		}
	    
		
		@OneToMany(mappedBy = "trainer")
		@JsonIgnore
		  private List<Batch> batches;

		  public List<Batch> getBatches() {
		      return batches;
		  }

		  public void setBatches(List<Batch> batches) {
		      this.batches = batches;
		  }
		  
	    
	    
}