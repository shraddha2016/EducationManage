
package com.edumanage.Dao;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.edumanage.entity.User;
import com.edumanage.repository.UserRepository;
import com.edumanage.service.UserService;

@Service
public class UserDao implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public User addAdmin(User user) {

        if (userRepository.existsByRole("ADMIN")) {
            throw new RuntimeException("Admin already exists");
        }

        user.setRole("ADMIN");

        user.setPassword(
                passwordEncoder.encode(user.getPassword())
        );

        return userRepository.save(user);
    }

    @Override
    public User login(String email, String password) {

        User user = userRepository.findByEmail(email);

        if (user != null &&
                passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }

        throw new RuntimeException("Invalid email or password");
    }
}
