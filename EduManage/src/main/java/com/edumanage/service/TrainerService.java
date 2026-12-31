package com.edumanage.service;

import java.util.List;

import com.edumanage.entity.Trainer;

public interface TrainerService 
{
	 Trainer addTrainer(Trainer trainer);
	 List <Trainer> getAllTrainers();
	 Trainer updateTrainer(int trainerId,Trainer trainer);
	 
	 void deleteTrainer(int trainerId);
	 
}
