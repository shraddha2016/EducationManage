
import { Link } from 'react-router-dom'

function Home() {
  return (
    <div className="home-page">

      {/* Navbar */}
      <nav className="home-navbar">
        <h2>EduManage</h2>

        <div className="home-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#contact">Contact</a>
          <Link to="/login" className="login-btn">Login</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">INSTITUTE MANAGEMENT SYSTEM</span>

          <h1>
            Manage Your Institute
            <span> Smarter & Better</span>
          </h1>

          <p>
            EduManage is a complete institute management
            system that helps manage students, trainers,
            batches, attendance and assignments in one place.
          </p>

          <Link to="/login" className="hero-btn">
            Get Started
          </Link>
        </div>

        <div className="hero-image">
          <div className="hero-icon">🎓</div>
          <h2>EduManage</h2>
          <p>Smart Institute Management</p>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about-section">
        <h2>About EduManage</h2>
        <p>
          EduManage simplifies institute administration
          through a centralized platform. Admins can manage
          students, trainers and batches, while trainers
          and students can access their academic activities.
        </p>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <h2>Our Features</h2>
        <p className="section-subtitle">
          Everything your institute needs in one platform.
        </p>

        <div className="features-grid">

          <div className="feature-card">
            <span>👨‍🎓</span>
            <h3>Student Management</h3>
            <p>Manage student details and profiles.</p>
          </div>

          <div className="feature-card">
            <span>👨‍🏫</span>
            <h3>Trainer Management</h3>
            <p>Manage trainers and their specializations.</p>
          </div>

          <div className="feature-card">
            <span>📚</span>
            <h3>Batch Management</h3>
            <p>Organize batches and allocate trainers.</p>
          </div>

          <div className="feature-card">
            <span>📅</span>
            <h3>Attendance</h3>
            <p>Track and monitor student attendance.</p>
          </div>

          <div className="feature-card">
            <span>📝</span>
            <h3>Task Management</h3>
            <p>Assign and manage student assignments.</p>
          </div>

          <div className="feature-card">
            <span>📊</span>
            <h3>Submissions</h3>
            <p>Review submissions, marks and feedback.</p>
          </div>

        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact-section">
        <h2>Contact Us</h2>
        <p>Have questions? We would love to hear from you.</p>

        <div className="contact-info">
          <p>Email: edumanage@example.com</p>
          <p>Website: EduManage Institute Management</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <h2>EduManage</h2>
        <p>Smart Institute Management System</p>
        <p>© 2026 EduManage. All Rights Reserved.</p>
      </footer>

    </div>
  )
}

export default Home
