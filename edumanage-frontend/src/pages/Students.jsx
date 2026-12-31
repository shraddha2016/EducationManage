
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import './Students.css'

function Students() {
  const navigate = useNavigate()

  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showEdit, setShowEdit] = useState(false)

  const [editStudent, setEditStudent] = useState({
    sid: '',
    sname: '',
    semail: '',
    sphone: '',
    scourse: '',
    status: 'Active'
  })

  // Fetch Students from Backend
  useEffect(() => {
    apiFetch('http://localhost:8080/student/all')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch students')
        }
        return response.json()
      })
      .then(data => {
        setStudents(data)
        setLoading(false)
      })
      .catch(error => {
        console.error('Student API Error:', error)
        setError('Unable to load students. Please check backend connection.')
        setLoading(false)
      })
  }, [])

  const handleEdit = (student) => {
    setEditStudent({ ...student })
    setShowEdit(true)
  }

  const handleChange = (e) => {
    setEditStudent({
      ...editStudent,
      [e.target.name]: e.target.value
    })
  }

  
const handleUpdate = async (e) => {
  e.preventDefault()

  try {
    const response = await apiFetch(
      `http://localhost:8080/student/update/${editStudent.sid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editStudent)
      }
    )

    if (!response.ok) {
      throw new Error('Student update failed')
    }

    const updatedStudent = await response.json()

    setStudents(students.map(student =>
      student.sid === updatedStudent.sid
        ? updatedStudent
        : student
    ))

    setShowEdit(false)
    alert('Student Updated Successfully!')

  } catch (error) {
    console.error('Update Error:', error)
    alert('Unable to update student. Please try again.')
  }
}

  // Temporary local delete; backend integration next
  
const handleDelete = async (sid) => {
  if (!window.confirm('Are you sure you want to delete this student?')) {
    return
  }

  try {
    const response = await apiFetch(
      `http://localhost:8080/student/delete/${sid}`,
      {
        method: 'DELETE'
      }
    )

    if (!response.ok) {
      throw new Error('Student delete failed')
    }

    setStudents(students.filter(student => student.sid !== sid))

    alert('Student Deleted Successfully!')

  } catch (error) {
    console.error('Delete Error:', error)
    alert('Unable to delete student. Please try again.')
  }
}


  return (
    <div className="students-page">

      <div className="students-header">
        <h1>Registered Students</h1>

        <button
          className="add-student-btn"
          onClick={() => navigate('/admin/add-student')}
        >
          + Add Student
        </button>
      </div>

      <div className="students-table-section">
        <div className="students-table-container">

          {loading ? (
            <p>Loading students...</p>
          ) : error ? (
            <p>{error}</p>
          ) : (
            <table className="students-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {students.length > 0 ? (
                  students.map(student => (
                    <tr key={student.sid}>
                      <td>{student.sid}</td>
                      <td>{student.sname || '-'}</td>
                      <td>{student.semail || '-'}</td>
                      <td>{student.sphone || '-'}</td>
                      <td>{student.scourse || '-'}</td>

                      <td>
                        <span className={`student-status ${
                          student.status === 'Active' ? 'active' : 'inactive'
                        }`}>
                          {student.status || '-'}
                        </span>
                      </td>

                      <td>
                        <div className="student-actions">
                          <button
                            className="student-edit-btn"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>

                          <button
                            className="student-delete-btn"
                            onClick={() => handleDelete(student.sid)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="students-empty">
                      No students registered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

        </div>
      </div>

      {showEdit && (
        <div className="student-modal-overlay">
          <div className="student-modal">
            <h2>Edit Student Details</h2>

            <form onSubmit={handleUpdate}>
              <label>Student Name</label>
              <input
                type="text"
                name="sname"
                value={editStudent.sname || ''}
                onChange={handleChange}
                required
              />

              <label>Email</label>
              <input
                type="email"
                name="semail"
                value={editStudent.semail || ''}
                onChange={handleChange}
                required
              />

              <label>Phone</label>
              <input
                type="text"
                name="sphone"
                value={editStudent.sphone || ''}
                onChange={handleChange}
                required
              />

              <label>Course</label>
              <input
                type="text"
                name="scourse"
                value={editStudent.scourse || ''}
                onChange={handleChange}
                required
              />

              <label>Status</label>
              <select
                name="status"
                value={editStudent.status || 'Active'}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="student-modal-actions">
                <button type="submit" className="student-save-btn">
                  Update
                </button>

                <button
                  type="button"
                  className="student-cancel-btn"
                  onClick={() => setShowEdit(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Students
