package com.edumanage.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.edumanage.entity.User;

public interface UserRepository extends JpaRepository<User, Integer> 
{
    boolean existsByRole(String role);
    User findByEmail(String email);
}