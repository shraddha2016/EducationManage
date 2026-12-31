
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './TrainerDashboard.css'

function TrainerDashboard() {

  const user = JSON.parse(localStorage.getItem('eduUser') || 'null') || {}

  const [dashboard, setDashboard] = useState({
    trainerName: user.name || 'Trainer',
    totalBatches: 0,
    totalStudents: 0,
    assignedTasks: 0,
    pendingSubmissions: 0
  })

  useEffect(() => {
    if (!user.id) return

    apiFetch(`http://localhost:8080/trainer/dashboard/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Dashboard data not found')
        }
        return response.json()
      })
      .then(data => {
        setDashboard(data)
      })
      .catch(error => {
        console.error('Trainer Dashboard Error:', error)
      })
  }, [])

  return (
    <div className="trainer-dashboard">

      <div className="trainer-heading">
        <h1>Welcome to Trainer Dashboard</h1>
      </div>

      <div className="trainer-stats">

        <div className="trainer-stat-card">
          <div className="stat-icon">📚</div>
          <h3>My Batches</h3>
          <h2>{dashboard.totalBatches}</h2>
        </div>

        <div className="trainer-stat-card">
          <div className="stat-icon">👨‍🎓</div>
          <h3>My Students</h3>
          <h2>{dashboard.totalStudents}</h2>
        </div>

        <div className="trainer-stat-card">
          <div className="stat-icon">📋</div>
          <h3>Assigned Tasks</h3>
          <h2>{dashboard.assignedTasks}</h2>
        </div>

        <div className="trainer-stat-card">
          <div className="stat-icon">📂</div>
          <h3>Pending Submissions</h3>
          <h2>{dashboard.pendingSubmissions}</h2>
        </div>

      </div>

    </div>
  )
}

export default TrainerDashboard
