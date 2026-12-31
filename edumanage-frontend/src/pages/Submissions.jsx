
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './Submissions.css'

function Submissions() {

  const [filter, setFilter] = useState('All')
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('http://localhost:8080/submission/all')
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
        console.error('Error fetching submissions:', error)
        setLoading(false)
      })
  }, [])

  const evaluated = submissions.filter(
    item => item.status?.toUpperCase() === 'GRADED'
  ).length

  const pending = submissions.filter(
    item => item.status?.toUpperCase() !== 'GRADED'
  ).length

  const evaluatedMarks = submissions
    .filter(item => item.status?.toUpperCase() === 'GRADED')
    .map(item => item.marks)

  const averageMarks = evaluatedMarks.length > 0
    ? Math.round(
        evaluatedMarks.reduce((total, mark) => total + mark, 0) /
        evaluatedMarks.length
      )
    : 0

  const filteredSubmissions = filter === 'All'
    ? submissions
    : submissions.filter(item =>
        filter === 'Evaluated'
          ? item.status?.toUpperCase() === 'GRADED'
          : item.status?.toUpperCase() !== 'GRADED'
      )

  if (loading) {
    return <div className="submissions-page">Loading submissions...</div>
  }

  return (
    <div className="submissions-page">

      <div className="submissions-header">
        <div>
          <h1>Submission Overview</h1>
          <p>Monitor student task submissions and evaluation status</p>
        </div>

        <select
          className="submission-filter"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="All">All Submissions</option>
          <option value="Pending">Pending</option>
          <option value="Evaluated">Evaluated</option>
        </select>
      </div>

      <div className="submission-summary">

        <div className="submission-card">
          <div className="submission-icon">📄</div>
          <h3>Total Submissions</h3>
          <h2>{submissions.length}</h2>
        </div>

        <div className="submission-card">
          <div className="submission-icon">⏳</div>
          <h3>Pending Evaluation</h3>
          <h2 className="submission-pending">{pending}</h2>
        </div>

        <div className="submission-card">
          <div className="submission-icon">✅</div>
          <h3>Evaluated</h3>
          <h2 className="submission-evaluated">{evaluated}</h2>
        </div>

        <div className="submission-card">
          <div className="submission-icon">🏆</div>
          <h3>Average Marks</h3>
          <h2 className="submission-average">{averageMarks}</h2>
        </div>

      </div>

      <div className="submission-table-section">

        <h2>Student Submissions</h2>

        <div className="submission-table-container">

          <table className="submission-table">

            <thead>
              <tr>
                <th>Submission ID</th>
                <th>Student Name</th>
                <th>Task Title</th>
                <th>Submission Date</th>
                <th>Marks</th>
                <th>Feedback</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredSubmissions.length > 0 ? (
                filteredSubmissions.map(item => (
                  <tr key={item.submissionId}>
                    <td>{item.submissionId}</td>
                    <td>{item.student?.sname || 'N/A'}</td>
                    <td>{item.task?.taskTitle || 'N/A'}</td>
                    <td>{item.submissionDate || 'N/A'}</td>

                    <td>
                      {item.status?.toUpperCase() === 'GRADED'
                        ? item.marks
                        : '-'}
                    </td>

                    <td>{item.feedback || '-'}</td>

                    <td>
                      <span className={`submission-status ${
                        item.status?.toUpperCase() === 'GRADED'
                          ? 'evaluated'
                          : 'pending'
                      }`}>
                        {item.status?.toUpperCase() === 'GRADED'
                          ? 'Evaluated'
                          : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-submission">
                    No submissions found
                  </td>
                </tr>
              )}
            </tbody>

          </table>

        </div>

      </div>

    </div>
  )
}

export default Submissions
