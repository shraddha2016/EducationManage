
package com.edumanage.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.edumanage.entity.Trainer;

public interface TrainerRepository extends JpaRepository<Trainer, Integer>
{
	  boolean existsByEmail(String email);

	  Trainer findByEmail(String email);

	  
	
}