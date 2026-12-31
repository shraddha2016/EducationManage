
package com.edumanage.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;

import com.edumanage.entity.User;
import com.edumanage.service.UserService;

@RestController
@RequestMapping("/admin")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/add")
    public User addAdmin(@RequestBody User user) {
        return userService.addAdmin(user);
    }

    @PostMapping("/login")
    public User login(
            @RequestParam String email,
            @RequestParam String password,
            HttpSession session) {

        User user = userService.login(email, password);

        session.setAttribute("userId", user.getUserId());
        session.setAttribute("userEmail", user.getEmail());
        session.setAttribute("userRole", "ADMIN");

        return user;
    }

    @PostMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "Admin logged out successfully";
    }
}
