
import { useState, useEffect } from 'react'
import { apiFetch } from '../api'
import './Batches.css'

function Batches() {

  const [trainers, setTrainers] = useState([])
  const [students, setStudents] = useState([])
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)

  const emptyForm = {
    batchName: '',
    courseName: '',
    timing: '',
    status: 'Active',
    trainerId: ''
  }

  const [formData, setFormData] = useState(emptyForm)
  const [pageView, setPageView] = useState('list')
  const [editBatchId, setEditBatchId] = useState(null)

  const [selectedBatchId, setSelectedBatchId] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState('')

  // Load Backend Data
  const fetchData = async () => {
    try {
      const [trainerRes, studentRes, batchRes] = await Promise.all([
        apiFetch('http://localhost:8080/trainer/all'),
        apiFetch('http://localhost:8080/student/all'),
        apiFetch('http://localhost:8080/batch/all')
      ])

      if (!trainerRes.ok || !studentRes.ok || !batchRes.ok) {
        throw new Error('Failed to load data')
      }

      const trainerData = await trainerRes.json()
      const studentData = await studentRes.json()
      const batchData = await batchRes.json()

      setTrainers(trainerData)
      setStudents(studentData)
      setBatches(batchData)

    } catch (error) {
      console.error('Fetch Error:', error)
      alert('Unable to load data. Check backend connection.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Form Input Change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  // Create / Update Batch
  const handleSubmit = async (e) => {
    e.preventDefault()

    const duplicate = batches.some(
      batch =>
        batch.batchName.trim().toLowerCase() ===
        formData.batchName.trim().toLowerCase() &&
        batch.batchId !== editBatchId
    )

    if (duplicate) {
      alert('Batch name already exists!')
      return
    }

    const trainer = trainers.find(
      t => t.trainerId === Number(formData.trainerId)
    )

    if (!trainer) {
      alert('Please select trainer!')
      return
    }

    const batchData = {
      batchName: formData.batchName.trim(),
      courseName: formData.courseName.trim(),
      timing: formData.timing,
      status: formData.status,
      trainer: {
        trainerId: trainer.trainerId
      }
    }

    try {
      const url = editBatchId
        ? `http://localhost:8080/batch/update/${editBatchId}`
        : 'http://localhost:8080/batch/add'

      const response = await apiFetch(url, {
        method: editBatchId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(batchData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Batch operation failed')
      }

      await response.json()

      alert(
        editBatchId
          ? 'Batch updated successfully!'
          : 'Batch created successfully!'
      )

      setFormData(emptyForm)
      setEditBatchId(null)
      setPageView('list')

      await fetchData()

    } catch (error) {
      console.error('Batch Save Error:', error)
      alert(error.message || 'Unable to save batch.')
    }
  }

  // Edit Batch
  const handleEdit = (batch) => {
    setEditBatchId(batch.batchId)

    setFormData({
      batchName: batch.batchName || '',
      courseName: batch.courseName || '',
      timing: batch.timing || '',
      status: batch.status || 'Active',
      trainerId: String(batch.trainer?.trainerId || '')
    })

    setPageView('create')
  }

  // Delete Batch
  const handleDelete = async (batchId) => {
    if (!window.confirm('Are you sure you want to delete this batch?')) {
      return
    }

    try {
      const response = await apiFetch(
        `http://localhost:8080/batch/delete/${batchId}`,
        { method: 'DELETE' }
      )

      if (!response.ok) {
        throw new Error('Batch delete failed')
      }

      alert('Batch deleted successfully!')
      await fetchData()

    } catch (error) {
      console.error('Delete Error:', error)
      alert('Unable to delete batch. Check whether students are assigned.')
    }
  }

  // Selected Batch
  const selectedBatch = batches.find(
    batch => batch.batchId === Number(selectedBatchId)
  )

  // Current Students
  const currentStudents = students.filter(
    student =>
      Number(student.batch?.batchId) === Number(selectedBatchId)
  )

  // Unassigned Students
  const unassignedStudents = students.filter(
    student => !student.batch
  )

  // Assign Student (Backend + Database)
  const handleAssignStudent = async () => {

    if (!selectedBatchId || !selectedStudentId) {
      alert('Please select batch and student!')
      return
    }

    const studentId = Number(selectedStudentId)
    const batchId = Number(selectedBatchId)

    try {
      const response = await apiFetch(
        `http://localhost:8080/student/assign/${studentId}/${batchId}`,
        {
          method: 'PUT'
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Student assignment failed')
      }

      await fetchData()

      setSelectedStudentId('')

      alert('Student assigned successfully!')

    } catch (error) {
      console.error('Assign Error:', error)
      alert(error.message || 'Unable to assign student.')
    }
  }

  // Remove Student (Backend + Database)
  const handleRemoveStudent = async (studentId) => {

    if (!window.confirm('Remove this student from the batch?')) {
      return
    }

    try {
      const response = await apiFetch(
        `http://localhost:8080/student/remove-batch/${studentId}`,
        {
          method: 'PUT'
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Student removal failed')
      }

      await fetchData()

      alert('Student removed successfully!')

    } catch (error) {
      console.error('Remove Error:', error)
      alert(error.message || 'Unable to remove student.')
    }
  }

  // Trainer Name
  const getTrainerName = (trainerId) => {

    const trainer = trainers.find(
      t => t.trainerId === trainerId
    )

    return trainer
      ? `${trainer.name} - ${trainer.specialization}`
      : 'Not Assigned'
  }

  return (
    <div className="page-content batches-page">

      {/* MAIN BATCH PAGE */}
      {pageView === 'list' && (
        <>
          <h1 className="batches-main-title">Batches</h1>

          <div className="batch-top-actions">

            <button
              className="create-batch-btn"
              onClick={() => {
                setEditBatchId(null)
                setFormData(emptyForm)
                setPageView('create')
              }}
            >
              + Create New Batch
            </button>

            <button
              className="assign-main-btn"
              onClick={() => {
                setSelectedBatchId('')
                setSelectedStudentId('')
                setPageView('assign')
              }}
            >
              + Assign Students
            </button>

          </div>

          <div className="batch-table-card">

            <h2>Batches List</h2>

            <div className="table-container">
              <table className="batch-table">

                <thead>
                  <tr>
                    <th>Batch ID</th>
                    <th>Batch Name</th>
                    <th>Course</th>
                    <th>Assigned Trainer</th>
                    <th>Total Students</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7">Loading batches...</td>
                    </tr>
                  ) : batches.length > 0 ? (
                    batches.map(batch => (

                      <tr key={batch.batchId}>
                        <td>{batch.batchId}</td>
                        <td>{batch.batchName}</td>
                        <td>{batch.courseName}</td>

                        <td>
                          {getTrainerName(batch.trainer?.trainerId)}
                        </td>

                        <td>
                          {students.filter(
                            student =>
                              Number(student.batch?.batchId) === batch.batchId
                          ).length}
                        </td>

                        <td>
                          <span className={`batch-status ${(batch.status || '').toLowerCase()}`}>
                            {batch.status}
                          </span>
                        </td>

                        <td>
                          <div className="batch-action-buttons">

                            <button
                              className="batch-edit-btn"
                              onClick={() => handleEdit(batch)}
                            >
                              Edit
                            </button>

                            <button
                              className="batch-delete-btn"
                              onClick={() => handleDelete(batch.batchId)}
                            >
                              Delete
                            </button>

                          </div>
                        </td>
                      </tr>

                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="batch-empty">
                        No Batches Available
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </div>
        </>
      )}

      {/* CREATE / EDIT BATCH PAGE */}
      {pageView === 'create' && (
        <div className="batch-form-page">

          <h1>
            {editBatchId ? 'Edit Batch' : 'Create New Batch'}
          </h1>

          <div className="batch-form-card">

            <form onSubmit={handleSubmit}>

              <div className="batch-form-grid">

                <div className="batch-input-group">
                  <label>Batch Name</label>
                  <input
                    type="text"
                    name="batchName"
                    value={formData.batchName}
                    onChange={handleChange}
                    placeholder="Enter batch name"
                    required
                  />
                </div>

                <div className="batch-input-group">
                  <label>Course Name</label>
                  <input
                    type="text"
                    name="courseName"
                    value={formData.courseName}
                    onChange={handleChange}
                    placeholder="Enter course name"
                    required
                  />
                </div>

                <div className="batch-input-group">
                  <label>Assign Trainer</label>
                  <select
                    name="trainerId"
                    value={formData.trainerId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Trainer</option>

                    {trainers.map(trainer => (
                      <option
                        key={trainer.trainerId}
                        value={trainer.trainerId}
                      >
                        {trainer.name} - {trainer.specialization}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="batch-input-group">
                  <label>Timing / Schedule</label>
                  <input
                    type="text"
                    name="timing"
                    value={formData.timing}
                    onChange={handleChange}
                    placeholder="10:00 AM - 12:00 PM"
                    required
                  />
                </div>

                <div className="batch-input-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

              </div>

              <div className="batch-form-actions">

                <button type="submit" className="batch-save-btn">
                  {editBatchId ? 'Update Batch' : 'Create Batch'}
                </button>

                <button
                  type="button"
                  className="batch-back-btn"
                  onClick={() => {
                    setFormData(emptyForm)
                    setEditBatchId(null)
                    setPageView('list')
                  }}
                >
                  Back
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* ASSIGN STUDENTS PAGE */}
      {pageView === 'assign' && (
        <div className="batch-form-page">

          <h1>Assign Students</h1>

          <div className="batch-form-card">

            <div className="batch-input-group">
              <label>Select Batch</label>

              <select
                value={selectedBatchId}
                onChange={e => {
                  setSelectedBatchId(e.target.value)
                  setSelectedStudentId('')
                }}
              >
                <option value="">Select Batch</option>

                {batches.map(batch => (
                  <option
                    key={batch.batchId}
                    value={batch.batchId}
                  >
                    {batch.batchName} - {batch.courseName}
                  </option>
                ))}
              </select>
            </div>

            {selectedBatch && (
              <>
                <h2 className="assigned-heading">
                  Currently Assigned Students
                </h2>

                <div className="assigned-student-list">

                  {currentStudents.length > 0 ? (
                    currentStudents.map(student => (
                      <div
                        className="assigned-student"
                        key={student.sid}
                      >
                        <div>
                          <strong>{student.sname}</strong>
                          <p>{student.semail}</p>
                        </div>

                        <button
                          className="batch-delete-btn"
                          onClick={() => handleRemoveStudent(student.sid)}
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="batch-info">
                      No students assigned to this batch.
                    </p>
                  )}

                </div>

                <hr className="batch-divider" />

                <h2 className="assigned-heading">
                  Assign New Student
                </h2>

                <div className="batch-input-group">
                  <label>Select Unassigned Student</label>

                  <select
                    value={selectedStudentId}
                    onChange={e => setSelectedStudentId(e.target.value)}
                  >
                    <option value="">Select Student</option>

                    {unassignedStudents.map(student => (
                      <option
                        key={student.sid}
                        value={student.sid}
                      >
                        {student.sname} - {student.scourse}
                      </option>
                    ))}
                  </select>
                </div>

                {unassignedStudents.length === 0 && (
                  <p className="batch-info">
                    No unassigned students available.
                  </p>
                )}

                <button
                  type="button"
                  className="batch-save-btn assign-submit-btn"
                  onClick={handleAssignStudent}
                  disabled={!selectedStudentId}
                >
                  Assign Student
                </button>
              </>
            )}

            <div className="batch-form-actions">
              <button
                type="button"
                className="batch-back-btn"
                onClick={() => setPageView('list')}
              >
                Back to Batches
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default Batches
