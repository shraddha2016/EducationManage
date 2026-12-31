package com.edumanage.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendCredentials(String toEmail, String name, String password) {

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("radhamane6102@gmail.com");

        message.setTo(toEmail);
        message.setSubject("EduManage Login Credentials");

        message.setText(
            "Hello " + name + ",\n\n" +
            "Your EduManage account has been created.\n\n" +
            "Email: " + toEmail + "\n" +
            "Password: " + password + "\n\n" +
            "Please use these credentials to login.\n\n" +
            "Regards,\nEduManage Team"
        );

        mailSender.send(message);
       
    }
}