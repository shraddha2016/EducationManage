package com.edumanage.service;

import java.util.List;

import com.edumanage.entity.Batch;

public interface BatchService 
{

	
	Batch addBatch (Batch batch);
	
	List<Batch>getAllBatches();
	
	Batch updateBatch(int id ,Batch batch);
	
	void deleteBatch(int id);
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
}
