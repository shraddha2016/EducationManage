
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './TrainerSubmissions.css'

function TrainerSubmissions() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {}

  const [submissions, setSubmissions] = useState([])
  const [selected, setSelected] = useState(null)
  const [marks, setMarks] = useState('')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Fetch trainer submissions
  const fetchSubmissions = () => {
    if (!user.id) {
      setLoading(false)
      return
    }

    apiFetch(`http://localhost:8080/submission/trainer/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch submissions')
        }
        return response.json()
      })
      .then(data => {
        setSubmissions(data)
        setLoading(false)
      })
      .catch(error => {
        console.error('Submissions Error:', error)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchSubmissions()
  }, [])

  // Generate grade according to marks
  const calculateGrade = (marks) => {
    const score = Number(marks)

    if (score >= 90) return 'A+'
    if (score >= 80) return 'A'
    if (score >= 70) return 'B'
    if (score >= 60) return 'C'
    if (score >= 50) return 'D'
    return 'F'
  }

  // Open evaluation popup
  const handleEvaluate = (submission) => {
    setSelected(submission)
    setMarks(
      submission.status === 'GRADED'
        ? String(submission.marks)
        : ''
    )
    setFeedback(submission.feedback || '')
  }

  // Save marks and feedback to database
  const handleSave = async (e) => {
    e.preventDefault()

    if (
      marks === '' ||
      Number(marks) < 0 ||
      Number(marks) > 100
    ) {
      alert('Please enter marks between 0 and 100.')
      return
    }

    try {
      setSaving(true)

      const response = await apiFetch(
        `http://localhost:8080/submission/grade/${selected.submissionId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            marks: Number(marks),
            feedback: feedback
          })
        }
      )

      if (!response.ok) {
        throw new Error('Failed to save evaluation')
      }

      await response.json()

      alert('Marks, Grade and Feedback saved successfully!')

      setSelected(null)
      fetchSubmissions()

    } catch (error) {
      console.error('Evaluation Error:', error)
      alert('Failed to save evaluation. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const pending = submissions.filter(
    s => s.status?.toUpperCase() === 'SUBMITTED'
  ).length

  const evaluated = submissions.filter(
    s => s.status?.toUpperCase() === 'GRADED'
  ).length

  return (
    <div className="trainer-submissions-page">

      <h1>Student Submissions</h1>
      <p>Review submissions and give marks, grades and feedback.</p>

      <div className="trainer-submission-summary">

        <div className="trainer-submission-card">
          <h3>Total Submissions</h3>
          <h2>{submissions.length}</h2>
        </div>

        <div className="trainer-submission-card">
          <h3>Pending</h3>
          <h2>{pending}</h2>
        </div>

        <div className="trainer-submission-card">
          <h3>Evaluated</h3>
          <h2>{evaluated}</h2>
        </div>

      </div>

      <div className="trainer-submission-table-section">

        <h2>Submission Details</h2>

        <div className="trainer-submission-table-container">

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Task</th>
                <th>Batch</th>
                <th>Submission Date</th>
                <th>Status</th>
                <th>Marks</th>
                <th>Grade</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="9">Loading submissions...</td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan="9">No submissions available.</td>
                </tr>
              ) : (

                submissions.map(item => {

                  const isGraded =
                    item.status?.toUpperCase() === 'GRADED'

                  const displayStatus = isGraded
                    ? 'Evaluated'
                    : 'Pending'

                  const grade = isGraded
                    ? calculateGrade(item.marks)
                    : ''

                  return (
                    <tr key={item.submissionId}>

                      <td>{item.submissionId}</td>

                      <td>{item.student?.sname || '-'}</td>

                      <td>{item.task?.taskTitle || '-'}</td>

                      <td>
                        {item.task?.batch?.batchName || '-'}
                      </td>

                      <td>{item.submissionDate || '-'}</td>

                      <td>
                        <span className={`trainer-submission-status ${displayStatus.toLowerCase()}`}>
                          {displayStatus}
                        </span>
                      </td>

                      <td>
                        {isGraded ? `${item.marks}/100` : '-'}
                      </td>

                      <td>
                        {grade ? (
                          <span className="trainer-grade-badge">
                            {grade}
                          </span>
                        ) : '-'}
                      </td>

                      <td>
                        <button
                          className="trainer-evaluate-btn"
                          onClick={() => handleEvaluate(item)}
                        >
                          {isGraded ? 'Edit' : 'Evaluate'}
                        </button>
                      </td>

                    </tr>
                  )
                })

              )}

            </tbody>
          </table>

        </div>
      </div>

      {selected && (

        <div className="trainer-submission-modal-overlay">

          <div className="trainer-submission-modal">

            <h2>Evaluate Submission</h2>

            <p>
              <strong>Student:</strong>{' '}
              {selected.student?.sname}
            </p>

            <p>
              <strong>Task:</strong>{' '}
              {selected.task?.taskTitle}
            </p>

            <p>
              <strong>Batch:</strong>{' '}
              {selected.task?.batch?.batchName}
            </p>

            <p>
              <strong>Submission:</strong>{' '}
              {selected.submissionText || 'No submission text'}
            </p>

            <form onSubmit={handleSave}>

              <label>Marks (Out of 100)</label>

              <input
                type="number"
                min="0"
                max="100"
                value={marks}
                onChange={e => setMarks(e.target.value)}
                required
              />

              <label>Generated Grade</label>

              <input
                type="text"
                value={
                  marks === '' ||
                  Number(marks) < 0 ||
                  Number(marks) > 100
                    ? ''
                    : calculateGrade(marks)
                }
                placeholder="Grade will generate automatically"
                readOnly
              />

              <label>Trainer Feedback</label>

              <textarea
                rows="4"
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
                placeholder="Enter feedback for student"
              />

              <div className="trainer-submission-modal-buttons">

                <button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Evaluation'}
                </button>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  disabled={saving}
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

export default TrainerSubmissions
