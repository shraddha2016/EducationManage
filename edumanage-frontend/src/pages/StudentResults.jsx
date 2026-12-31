
import { useEffect, useState } from 'react';
import { apiFetch } from '../api'
import './StudentResults.css';

function StudentResults() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {};

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    if (!user.id) {
      setLoading(false);
      return;
    }

    apiFetch(`http://localhost:8080/submission/student/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Unable to fetch results');
        }
        return response.json();
      })
      .then(data => setResults(data))
      .catch(error => console.error('Results Error:', error))
      .finally(() => setLoading(false));

  }, [user.id]);

  const evaluated = results.filter(
    result => result.status?.toUpperCase() === 'GRADED'
  );

  const pending = results.filter(
    result => result.status?.toUpperCase() !== 'GRADED'
  );

  const totalMarks = evaluated.reduce(
    (sum, result) => sum + (Number(result.marks) || 0), 0
  );

  const average = evaluated.length
    ? Math.round(totalMarks / evaluated.length)
    : 0;

  const getGrade = (marks) => {
    if (marks >= 90) return 'A+';
    if (marks >= 80) return 'A';
    if (marks >= 70) return 'B';
    if (marks >= 60) return 'C';
    if (marks >= 50) return 'D';
    return 'F';
  };

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="student-results-page">

      <h1>My Results</h1>
      <p>View your task marks, grades and trainer feedback.</p>

      <div className="student-result-summary">

        <div className="student-result-card">
          <h3>Total Tasks</h3>
          <h2>{results.length}</h2>
        </div>

        <div className="student-result-card">
          <h3>Evaluated</h3>
          <h2>{evaluated.length}</h2>
        </div>

        <div className="student-result-card">
          <h3>Pending</h3>
          <h2>{pending.length}</h2>
        </div>

        <div className="student-result-card">
          <h3>Average Marks</h3>
          <h2>{average}%</h2>
        </div>

      </div>

      <div className="student-results-table">

        <h2>Task Results</h2>

        {loading ? (
          <p>Loading results...</p>
        ) : (
          <table>

            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Task Name</th>
                <th>Submission Date</th>
                <th>Marks</th>
                <th>Grade</th>
                <th>Status</th>
                <th>Trainer Feedback</th>
              </tr>
            </thead>

            <tbody>

              {results.length > 0 ? (
                results.map((result, index) => {

                  const isGraded =
                    result.status?.toUpperCase() === 'GRADED';

                  return (
                    <tr key={result.submissionId}>

                      <td>{index + 1}</td>

                      <td>{result.task?.taskTitle || '-'}</td>

                      <td>{formatDate(result.submissionDate)}</td>

                      <td>
                        {isGraded
                          ? `${result.marks}/100`
                          : '-'}
                      </td>

                      <td>
                        <span className="student-grade">
                          {isGraded ? getGrade(result.marks) : '-'}
                        </span>
                      </td>

                      <td>
                        <span className={`student-result-status ${isGraded ? 'evaluated' : 'pending'}`}>
                          {isGraded ? 'Evaluated' : 'Pending'}
                        </span>
                      </td>

                      <td>
                        {result.feedback ||
                          (isGraded ? '-' : 'Waiting for trainer evaluation.')}
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7">No results available yet.</td>
                </tr>
              )}

            </tbody>

          </table>
        )}

      </div>

    </div>
  );
}

export default StudentResults;
