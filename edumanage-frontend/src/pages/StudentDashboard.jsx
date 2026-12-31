
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './StudentDashboard.css'

function StudentDashboard() {

  const user = JSON.parse(localStorage.getItem('eduUser') || 'null') || {}

  const [dashboard, setDashboard] = useState({
    studentName: '',
    email: '',
    batchName: 'Not Assigned',
    attendancePercentage: 0,
    assignedTasks: 0,
    pendingSubmissions: 0
  })

  useEffect(() => {
    if (!user.id) return

    apiFetch(`http://localhost:8080/student/dashboard/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Dashboard data not found')
        }
        return response.json()
      })
      .then(data => setDashboard(data))
      .catch(error => console.error('Dashboard Error:', error))

  }, [user.id])

  return (
    <div className="student-dashboard">

      <div className="student-heading">
        <h1>Welcome to Student Dashboard</h1>
      </div>

      <div className="student-stats">

        <div className="student-stat-card">
          <h3>My Batch</h3>
          <h2>{dashboard.batchName}</h2>
        </div>

        <div className="student-stat-card">
          <h3>My Attendance</h3>
          <h2>{dashboard.attendancePercentage}%</h2>
        </div>

        <div className="student-stat-card">
          <h3>Assigned Tasks</h3>
          <h2>{dashboard.assignedTasks}</h2>
        </div>

        <div className="student-stat-card">
          <h3>Pending Submissions</h3>
          <h2>{dashboard.pendingSubmissions}</h2>
        </div>

      </div>

    </div>
  )
}

export default StudentDashboard
