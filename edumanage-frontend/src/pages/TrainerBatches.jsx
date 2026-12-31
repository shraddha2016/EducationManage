
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './TrainerBatches.css'

function TrainerBatches() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {}

  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState(null)

  useEffect(() => {
    if (!user.id) return

    apiFetch(`http://localhost:8080/batch/trainer/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Unable to fetch batches')
        }
        return response.json()
      })
      .then(data => {
        setBatches(data)
      })
      .catch(error => {
        console.error('Trainer Batches Error:', error)
      })
  }, [])

  const totalStudents = batches.reduce(
    (total, batch) => total + (batch.students?.length || 0), 0
  )

  return (
    <div className="trainer-batches-page">

      <div className="trainer-batches-header">
        <h1>My Batches</h1>
        <p>View all batches assigned to you.</p>
      </div>

      <div className="trainer-batches-summary">

        <div className="trainer-batch-summary-card">
          <h3>Total Batches</h3>
          <h2>{batches.length}</h2>
        </div>

        <div className="trainer-batch-summary-card">
          <h3>Active Batches</h3>
          <h2>
            {batches.filter(b => b.status?.toLowerCase() === 'active').length}
          </h2>
        </div>

        <div className="trainer-batch-summary-card">
          <h3>Total Students</h3>
          <h2>{totalStudents}</h2>
        </div>

      </div>

      <div className="trainer-batches-table-section">
        <h2>Assigned Batch Details</h2>

        <div className="trainer-batches-table-container">
          <table>
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Batch Name</th>
                <th>Course Name</th>
                <th>Timing</th>
                <th>Total Students</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {batches.length > 0 ? (
                batches.map(batch => (
                  <tr key={batch.batchId}>
                    <td>{batch.batchId}</td>
                    <td>{batch.batchName}</td>
                    <td>{batch.courseName}</td>
                    <td>{batch.timing}</td>
                    <td>{batch.students?.length || 0}</td>
                    <td>
                      <span className={`trainer-batch-status ${(batch.status || '').toLowerCase()}`}>
                        {batch.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="trainer-view-batch-btn"
                        onClick={() => setSelectedBatch(batch)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">No batches assigned yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedBatch && (
        <div className="trainer-batch-modal-overlay">
          <div className="trainer-batch-modal">

            <h2>Batch Details</h2>

            <p><strong>Batch ID:</strong> {selectedBatch.batchId}</p>
            <p><strong>Batch Name:</strong> {selectedBatch.batchName}</p>
            <p><strong>Course:</strong> {selectedBatch.courseName}</p>
            <p><strong>Timing:</strong> {selectedBatch.timing}</p>
            <p><strong>Total Students:</strong> {selectedBatch.students?.length || 0}</p>
            <p><strong>Status:</strong> {selectedBatch.status}</p>

            <button onClick={() => setSelectedBatch(null)}>
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  )
}

export default TrainerBatches
