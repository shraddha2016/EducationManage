# EduManage – Education Management System

A web application to manage trainers, students, batches, attendance and tasks in a training institute.

## Features
- **Admin:** manage trainers, students and batches
- **Trainer:** view batches and students, mark attendance, assign tasks, give feedback
- **Student:** view batch and attendance, submit tasks, view feedback

## Technologies
- **Frontend:** React, Vite, React Router
- **Backend:** Java 17, Spring Boot, Spring Data JPA
- **Database:** MySQL
- **Other:** BCrypt, Brevo SMTP

## How to Run

### 1. Database
Start MySQL and create the database:
```sql
CREATE DATABASE edumanage;
```
Check the database settings in `EduManage/src/main/resources/application.properties`.

### 2. Environment Variables
Set these for sending email:
- `BREVO_SMTP_LOGIN`
- `BREVO_SMTP_KEY`

### 3. Backend
```bash
cd EduManage
./mvnw spring-boot:run
```

### 4. Frontend
```bash
cd edumanage-frontend
npm install
npm run dev
```

## Project Team
Rohini Gaikwad and Shraddha Mane

**Guide:** Vaibhav Barde Sir
