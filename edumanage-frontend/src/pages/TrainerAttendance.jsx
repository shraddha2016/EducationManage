
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './TrainerAttendance.css'

function TrainerAttendance() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {}

  const [batches, setBatches] = useState([])
  const [batchId, setBatchId] = useState('')
  const [date, setDate] = useState(
    new Date().toLocaleDateString('en-CA')
  )
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [refresh, setRefresh] = useState(0)

  // Fetch only logged-in Trainer's batches
  useEffect(() => {
    if (!user.id) return

    apiFetch(`http://localhost:8080/batch/trainer/${user.id}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load batches')
        return res.json()
      })
      .then(data => {
        setBatches(data)

        if (data.length > 0) {
          setBatchId(String(data[0].batchId))
        } else {
          setBatchId('')
        }
      })
      .catch(error => console.error(error))

  }, [])

  // Fetch students and existing attendance
  useEffect(() => {
    if (!batchId || !date) {
      setStudents([])
      return
    }

    const selectedBatch = batches.find(
      b => b.batchId === Number(batchId)
    )

    if (!selectedBatch) return

    setLoading(true)

    apiFetch(`http://localhost:8080/attendance/batch/${batchId}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load attendance')
        return res.json()
      })
      .then(records => {

        const batchStudents = selectedBatch.students || []

        const updatedStudents = batchStudents.map(student => {
          const existing = records.find(
            record =>
              record.student?.sid === student.sid &&
              record.attendanceDate === date
          )

          return {
            id: student.sid,
            name: student.sname,
            status: existing ? existing.status : 'PRESENT',
            attendanceId: existing?.attendanceId || null
          }
        })

        setStudents(updatedStudents)
        setLoading(false)
      })
      .catch(error => {
        console.error(error)
        setLoading(false)
      })

  }, [batchId, date, batches, refresh])

  const handleStatusChange = (id, status) => {
    setStudents(prev =>
      prev.map(student =>
        student.id === id ? { ...student, status } : student
      )
    )
  }

  // Save attendance
  const handleSave = async () => {

    const selectedBatch = batches.find(
      b => b.batchId === Number(batchId)
    )

    if (!selectedBatch) {
      alert('Please select a batch!')
      return
    }

    try {
      const requests = students.map(student => {

        const attendanceData = {
          attendanceDate: date,
          status: student.status.toUpperCase()
        }

        if (student.attendanceId) {
          return apiFetch(
            `http://localhost:8080/attendance/update/${student.attendanceId}`,
            {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(attendanceData)
            }
          )
        }

        return apiFetch('http://localhost:8080/attendance/mark', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...attendanceData,
            student: { sid: student.id },
            batch: { batchId: Number(batchId) },
            trainer: {
              trainerId: user.id
            }
          })
        })
      })

      const responses = await Promise.all(requests)

      if (responses.some(response => !response.ok)) {
        throw new Error('Some attendance records could not be saved.')
      }

      alert('Attendance saved successfully!')

      setRefresh(prev => prev + 1)

    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  const present = students.filter(
    s => s.status === 'PRESENT'
  ).length

  const absent = students.filter(
    s => s.status === 'ABSENT'
  ).length

  const late = students.filter(
    s => s.status === 'LATE'
  ).length

  return (
    <div className="trainer-attendance-page">

      <h1>Attendance Management</h1>
      <p>Mark and manage attendance for your assigned batches.</p>

      <div className="attendance-filter">

        <div>
          <label>Select Batch</label>
          <select
            value={batchId}
            onChange={e => setBatchId(e.target.value)}
          >
            {batches.map(batch => (
              <option key={batch.batchId} value={batch.batchId}>
                {batch.batchName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Select Date</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>

      </div>

      <div className="attendance-summary">

        <div className="attendance-summary-card">
          <h3>Total Students</h3>
          <h2>{students.length}</h2>
        </div>

        <div className="attendance-summary-card">
          <h3>Present</h3>
          <h2>{present}</h2>
        </div>

        <div className="attendance-summary-card">
          <h3>Absent</h3>
          <h2>{absent}</h2>
        </div>

        <div className="attendance-summary-card">
          <h3>Late</h3>
          <h2>{late}</h2>
        </div>

      </div>

      <div className="attendance-table-section">

        <h2>Student Attendance</h2>

        <div className="attendance-table-container">

          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Attendance Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="3">Loading students...</td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="3">No students found in this batch.</td>
                </tr>
              ) : (
                students.map(student => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>
                      <select
                        className={`attendance-status-select ${student.status.toLowerCase()}`}
                        value={student.status}
                        onChange={e =>
                          handleStatusChange(student.id, e.target.value)
                        }
                      >
                        <option value="PRESENT">Present</option>
                        <option value="ABSENT">Absent</option>
                        <option value="LATE">Late</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

        </div>

        <button
          className="save-attendance-btn"
          onClick={handleSave}
          disabled={loading || students.length === 0}
        >
          Save Attendance
        </button>

      </div>

    </div>
  )
}

export default TrainerAttendance
