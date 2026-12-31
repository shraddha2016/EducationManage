
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import './Login.css'

function Login() {
  const [role, setRole] = useState('Admin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()

    if (!email || !password) {
      setMessage('Please enter email and password')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      let url = ''
      let params = {}

      if (role === 'Admin') {
        url = 'http://localhost:8080/admin/login'
        params = { email, password }
      } else if (role === 'Trainer') {
        url = 'http://localhost:8080/trainer/login'
        params = { email, password }
      } else {
        url = 'http://localhost:8080/student/login'
        params = { semail: email, spassword: password }
      }

      const query = new URLSearchParams(params)

      const response = await apiFetch(`${url}?${query.toString()}`, {
        method: 'POST',
        credentials: 'include'
      })

      if (!response.ok) {
        setMessage('Invalid email or password')
        return
      }

      const data = await response.json()

      const user = {
        role,
        email: role === 'Student' ? data.semail : data.email,
        id: role === 'Student'
          ? data.sid
          : role === 'Trainer'
            ? data.trainerId
            : data.userId,
        name: role === 'Student' ? data.sname : data.name
      }

      localStorage.setItem('eduUser', JSON.stringify(user))

      if (role === 'Admin') {
        navigate('/admin/dashboard')
      } else if (role === 'Trainer') {
        navigate('/trainer/dashboard')
      } else {
        navigate('/student/dashboard')
      }

    } catch (error) {
      console.error('Login error:', error)
      setMessage('Unable to connect to server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">

        <Link to="/" className="back-home">← Back to Home</Link>

        <p className="login-subtitle">Institute Management System</p>
        <p className="login-description">Please login to continue</p>

        <form onSubmit={handleLogin}>

          <label>Select Your Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="Admin">Admin</option>
            <option value="Trainer">Trainer</option>
            <option value="Student">Student</option>
          </select>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {message && <p className="login-message">{message}</p>}

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Logging in...' : `Login as ${role}`}
          </button>

        </form>

        <p className="login-note">
          Login credentials are provided by the Admin.
        </p>

      </div>
    </div>
  )
}

export default Login
