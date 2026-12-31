
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './TrainerStudents.css'

function TrainerStudents() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {}

  const [students, setStudents] = useState([])

  useEffect(() => {
    if (!user.id) return

    apiFetch(`http://localhost:8080/batch/trainer/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Unable to fetch students')
        }
        return response.json()
      })
      .then(batches => {

        const trainerStudents = batches.flatMap(batch =>
          (batch.students || []).map(student => ({
            id: student.sid,
            name: student.sname,
            email: student.semail,
            phone: student.sphone,
            course: student.scourse || batch.courseName,
            batch: batch.batchName,
            status: student.status || 'Active'
          }))
        )

        setStudents(trainerStudents)
      })
      .catch(error => {
        console.error('Trainer Students Error:', error)
      })

  }, [])

  return (
    <div className="trainer-students-page">

      <h1>My Students</h1>
      <p>View students from your assigned batches.</p>

      <div className="trainer-students-table-section">

        <h2>Student Details</h2>

        <div className="trainer-students-table-container">

          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Course</th>
                <th>Batch</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {students.length > 0 ? (
                students.map(student => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.phone}</td>
                    <td>{student.course}</td>
                    <td>{student.batch}</td>
                    <td>
                      <span className={`trainer-student-status ${(student.status || '').toLowerCase()}`}>
                        {student.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">No students found in your batches.</td>
                </tr>
              )}
            </tbody>

          </table>

        </div>
      </div>

    </div>
  )
}

export default TrainerStudents
