package com.edumanage.service;

import com.edumanage.entity.User;

public interface UserService 
{

    User addAdmin(User user);
    User login(String email, String password);

}