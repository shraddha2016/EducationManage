
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './Dashboard.css'

function Dashboard() {
  const [period, setPeriod] = useState('Daily')

  const [counts, setCounts] = useState({
    students: 0,
    trainers: 0,
    batches: 0,
    tasks: 0
  })

  const [attendanceList, setAttendanceList] = useState([])
  const [tasks, setTasks] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      const urls = [
        'http://localhost:8080/student/all',
        'http://localhost:8080/trainer/all',
        'http://localhost:8080/batch/all',
        'http://localhost:8080/task/all',
        'http://localhost:8080/attendance/all',
        'http://localhost:8080/submission/all'
      ]

      const results = await Promise.allSettled(
        urls.map(async url => {
          const response = await apiFetch(url)

          if (!response.ok) {
            throw new Error(`API failed: ${url}`)
          }

          return response.json()
        })
      )

      const getData = index => {
        if (results[index].status === 'fulfilled') {
          return results[index].value
        }

        console.error('Dashboard API Error:', results[index].reason)
        return []
      }

      const students = getData(0)
      const trainers = getData(1)
      const batches = getData(2)
      const taskData = getData(3)
      const attendance = getData(4)
      const submissionData = getData(5)

      setCounts({
        students: students.length,
        trainers: trainers.length,
        batches: batches.length,
        tasks: taskData.length
      })

      setAttendanceList(attendance)
      setTasks(taskData)
      setSubmissions(submissionData)
      setLoading(false)
    }

    fetchDashboardData()
  }, [])

  const formatDate = date => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  const getAttendancePercentage = records => {
    if (records.length === 0) return 0

    const present = records.filter(
      item => item.status?.toUpperCase() === 'PRESENT'
    ).length

    return Math.round((present / records.length) * 100)
  }

  const today = new Date()
  const todayDate = formatDate(today)

  const dailyRecords = attendanceList.filter(
    item => item.attendanceDate === todayDate
  )

  const dailyPresent = dailyRecords.filter(
    item => item.status?.toUpperCase() === 'PRESENT'
  ).length

  const dailyAbsent = dailyRecords.filter(
    item => item.status?.toUpperCase() === 'ABSENT'
  ).length

  const dailyLate = dailyRecords.filter(
    item => item.status?.toUpperCase() === 'LATE'
  ).length

  const dailyTotal = dailyRecords.length

  const dailyData = [
    {
      label: 'Present',
      value: dailyTotal ? Math.round(dailyPresent / dailyTotal * 100) : 0,
      color: 'present-bar'
    },
    {
      label: 'Absent',
      value: dailyTotal ? Math.round(dailyAbsent / dailyTotal * 100) : 0,
      color: 'absent-bar'
    },
    {
      label: 'Late',
      value: dailyTotal ? Math.round(dailyLate / dailyTotal * 100) : 0,
      color: 'late-bar'
    }
  ]

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))

    const dateString = formatDate(date)

    const records = attendanceList.filter(
      item => item.attendanceDate === dateString
    )

    return {
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      value: getAttendancePercentage(records)
    }
  })

  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth() - (5 - index),
      1
    )

    const month = date.getMonth()
    const year = date.getFullYear()

    const records = attendanceList.filter(item => {
      if (!item.attendanceDate) return false

      const attendanceDate = new Date(
        item.attendanceDate + 'T00:00:00'
      )

      return (
        attendanceDate.getMonth() === month &&
        attendanceDate.getFullYear() === year
      )
    })

    return {
      label: date.toLocaleDateString('en-US', { month: 'short' }),
      value: getAttendancePercentage(records)
    }
  })

  const attendanceData = {
    Daily: dailyData,
    Weekly: weeklyData,
    Monthly: monthlyData
  }

  // Task overview counts
  const completedTasks = submissions.filter(
    s =>
      s.status?.toUpperCase() === 'SUBMITTED' ||
      s.status?.toUpperCase() === 'GRADED'
  ).length

  const pendingTasks = Math.max(tasks.length - completedTasks, 0)

  const assignedTasks = tasks.filter(
    t =>
      t.status?.toUpperCase() === 'ASSIGNED' ||
      t.status?.toUpperCase() === 'ACTIVE'
  ).length

  if (loading) {
    return (
      <div className="page-content dashboard-page">
        Loading Dashboard...
      </div>
    )
  }

  return (
    <div className="page-content dashboard-page">
      <h1>Dashboard</h1>
      <p>Welcome to EduManage Admin Dashboard.</p>

      <div className="dashboard-cards">
        <div className="dashboard-card">
          <p>Total Students</p>
          <h1>{counts.students}</h1>
        </div>

        <div className="dashboard-card">
          <p>Total Trainers</p>
          <h1>{counts.trainers}</h1>
        </div>

        <div className="dashboard-card">
          <p>Total Batches</p>
          <h1>{counts.batches}</h1>
        </div>

        <div className="dashboard-card">
          <p>Tasks Assigned</p>
          <h1>{counts.tasks}</h1>
        </div>
      </div>

      {/* Tasks Overview */}
      <div className="attendance-dashboard">
        <h2>Tasks Overview</h2>
        <p>Monitor all tasks assigned by trainers.</p>

        <div className="dashboard-cards">
          <div className="dashboard-card">
            <p>Total Tasks</p>
            <h1>{tasks.length}</h1>
          </div>

          <div className="dashboard-card">
            <p>Completed Tasks</p>
            <h1>{completedTasks}</h1>
          </div>

          <div className="dashboard-card">
            <p>Pending Tasks</p>
            <h1>{pendingTasks}</h1>
          </div>

          <div className="dashboard-card">
            <p>Assigned Tasks</p>
            <h1>{assignedTasks}</h1>
          </div>
        </div>

        <h3>All Assigned Tasks</h3>

        <div className="trainer-task-table-container">
          <table>
            <thead>
              <tr>
                <th>Task ID</th>
                <th>Task Title</th>
                <th>Batch</th>
                <th>Trainer</th>
                <th>Assigned Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {tasks.length > 0 ? (
                tasks.map(t => (
                  <tr key={t.taskId}>
                    <td>{t.taskId}</td>
                    <td>{t.taskTitle}</td>
                    <td>{t.batch?.batchName || '-'}</td>
                    <td>{t.trainer?.name || t.trainer?.trainerName || '-'}</td>
                    <td>{t.assignedDate || '-'}</td>
                    <td>{t.dueDate || '-'}</td>
                    <td>
                      {t.status || 'ASSIGNED'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">No tasks assigned yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attendance Overview */}
      <div className="attendance-dashboard">
        <h2>Attendance Overview</h2>
        <p>Daily, Weekly and Monthly Attendance</p>

        <div className="attendance-tabs">
          {['Daily', 'Weekly', 'Monthly'].map(item => (
            <button
              key={item}
              className={period === item ? 'active-tab' : ''}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {period === 'Daily' && (
          <div className="attendance-summary">
            <div>
              <h3>{dailyPresent}</h3>
              <p>Present Today</p>
            </div>

            <div>
              <h3>{dailyAbsent}</h3>
              <p>Absent Today</p>
            </div>

            <div>
              <h3>{dailyLate}</h3>
              <p>Late Today</p>
            </div>
          </div>
        )}

        <h3>{period} Attendance Chart</h3>

        <div className="attendance-chart">
          {attendanceData[period].map((item, index) => (
            <div className="chart-column" key={index}>
              <div className="bar-area">
                <div
                  className={`attendance-bar ${item.color || ''}`}
                  style={{ height: `${item.value}%` }}
                >
                  {item.value > 0 ? `${item.value}%` : ''}
                </div>
              </div>

              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <p className="chart-note">
          Attendance statistics are calculated from database records.
        </p>
      </div>
    </div>
  )
}

export default Dashboard
