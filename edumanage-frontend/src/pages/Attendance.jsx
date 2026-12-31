
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './Attendance.css'

function Attendance() {
  const [period, setPeriod] = useState('Daily')
  const [attendanceList, setAttendanceList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('http://localhost:8080/attendance/all')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch attendance')
        }
        return response.json()
      })
      .then(data => {
        setAttendanceList(data)
        setLoading(false)
      })
      .catch(error => {
        console.error(error)
        setLoading(false)
      })
  }, [])

  const latestDate = attendanceList.length > 0
  ? attendanceList
      .map(item => item.attendanceDate)
      .sort()
      .reverse()[0]
  : null

  const filteredData = attendanceList.filter(item => {
    const date = item.attendanceDate

    if (period === 'Daily') {
  return date === latestDate
}

    const attendanceDate = new Date(date)
    const currentDate = new Date()
    const days = period === 'Weekly' ? 7 : 30

    const difference =
      (currentDate - attendanceDate) / (1000 * 60 * 60 * 24)

    return difference >= 0 && difference < days
  })

  const total = filteredData.length
  const present = filteredData.filter(
    item => item.status?.toUpperCase() === 'PRESENT'
  ).length
  const absent = filteredData.filter(
    item => item.status?.toUpperCase() === 'ABSENT'
  ).length
  const late = filteredData.filter(
    item => item.status?.toUpperCase() === 'LATE'
  ).length

  const percentage = total > 0
    ? Math.round((present / total) * 100)
    : 0

  if (loading) {
    return <div className="attendance-page">Loading attendance...</div>
  }

  return (
    <div className="attendance-page">

      <div className="attendance-header">
        <div>
          <h1>Attendance Overview</h1>
          <p>Overall institute attendance summary</p>
        </div>

        <div className="attendance-filter">
          {['Daily', 'Weekly', 'Monthly'].map(item => (
            <button
              key={item}
              className={period === item ? 'active-period' : ''}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="attendance-summary">

        <div className="attendance-card total-card">
          <div className="attendance-card-icon">📋</div>
          <h3>Total Records</h3>
          <h2>{total}</h2>
          <p>Attendance records</p>
        </div>

        <div className="attendance-card present-card">
          <div className="attendance-card-icon">✅</div>
          <h3>Present</h3>
          <h2>{present}</h2>
          <p>Students present</p>
        </div>

        <div className="attendance-card absent-card">
          <div className="attendance-card-icon">❌</div>
          <h3>Absent</h3>
          <h2>{absent}</h2>
          <p>Students absent</p>
        </div>

        <div className="attendance-card late-card">
          <div className="attendance-card-icon">⏰</div>
          <h3>Late</h3>
          <h2>{late}</h2>
          <p>Students late</p>
        </div>

      </div>

      <div className="attendance-chart-section">

        <div className="attendance-chart-header">
          <div>
            <h2>Attendance Statistics</h2>
            <p>{period} attendance summary</p>
          </div>

          <div className="attendance-percentage">
            <h2>{percentage}%</h2>
            <span>Attendance Rate</span>
          </div>
        </div>

        <div className="attendance-chart">

          {filteredData.map(item => (
            <div className="attendance-bar-item" key={item.attendanceId}>

              <span className="bar-value">
                {item.status}
              </span>

              <div className="bar-background">
                <div
                  className="bar-fill"
                  style={{
                    height: item.status === 'PRESENT' ? '100%' : '40%'
                  }}
                ></div>
              </div>

              <span className="bar-label">
                {item.student?.sname || 'Student'}
              </span>

            </div>
          ))}

          {total === 0 && <p>No attendance records found.</p>}

        </div>

        <div className="attendance-legend">
          <span><i className="legend-present"></i> Attendance</span>
          <span><i className="legend-remaining"></i> Remaining</span>
        </div>

      </div>

    </div>
  )
}

export default Attendance
