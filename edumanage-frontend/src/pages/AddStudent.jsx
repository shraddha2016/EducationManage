
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { apiFetch } from '../api'
import './AddStudent.css'

function AddStudent() {
  const navigate = useNavigate()

  const [student, setStudent] = useState({
    sname: '',
    semail: '',
    sphone: '',
    scourse: '',
    status: 'Active'
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setStudent({
      ...student,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await apiFetch('http://localhost:8080/student/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(student)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Student registration failed')
      }

      alert('Student Registration Successful!')

      setStudent({
        sname: '',
        semail: '',
        sphone: '',
        scourse: '',
        status: 'Active'
      })

      navigate('/admin/students')

    } catch (error) {
      console.error('Add Student Error:', error)
      setMessage(error.message || 'Unable to register student.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-student-page">
      <div className="add-student-form">

        <h1>Student Registration</h1>
        <p>Enter Student Details</p>

        <form onSubmit={handleSubmit}>

          <label>Student Name</label>
          <input
            type="text"
            name="sname"
            placeholder="Enter student name"
            value={student.sname}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="semail"
            placeholder="Enter email address"
            value={student.semail}
            onChange={handleChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="sphone"
            placeholder="Enter phone number"
            value={student.sphone}
            onChange={handleChange}
            required
          />

          <label>Course</label>
          <input
            type="text"
            name="scourse"
            placeholder="Enter course name"
            value={student.scourse}
            onChange={handleChange}
            required
          />

          <label>Status</label>
          <select
            name="status"
            value={student.status}
            onChange={handleChange}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {message && (
            <p style={{ color: 'red' }}>{message}</p>
          )}

          <div className="registration-buttons">
            <button
              type="submit"
              className="register-btn"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Submit'}
            </button>

            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate('/admin/students')}
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default AddStudent
