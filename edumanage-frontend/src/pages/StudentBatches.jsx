
import { useEffect, useState } from 'react';
import { apiFetch } from '../api'
import './StudentBatches.css';

function StudentBatches() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {};

  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user.id) {
      setLoading(false);
      return;
    }

    apiFetch(`http://localhost:8080/student/batch-details/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Batch details not found');
        }
        return response.json();
      })
      .then(data => setBatch(data))
      .catch(error => console.error('Batch Error:', error))
      .finally(() => setLoading(false));

  }, [user.id]);

  return (
    <div className="student-batches-page">
      <h1>My Batches</h1>
      <p>View your assigned batch details here.</p>

      {loading ? (
        <p>Loading batch details...</p>
      ) : batch ? (

        <div className="student-batch-container">

          <div className="student-batch-header">
            <h2>{batch.batchName}</h2>
            <span className="student-batch-status">
              {batch.status}
            </span>
          </div>

          <div className="student-batch-details">

            <div>
              <label>Course Name</label>
              <h3>{batch.courseName}</h3>
            </div>

            <div>
              <label>Assigned Trainer</label>
              <h3>{batch.trainer?.name || 'Not Assigned'}</h3>
            </div>

            <div>
              <label>Batch Timing</label>
              <h3>{batch.timing}</h3>
            </div>

            <div>
              <label>Batch Status</label>
              <h3>{batch.status}</h3>
            </div>

          </div>
        </div>

      ) : (
        <p>You are not assigned to any batch yet.</p>
      )}

    </div>
  );
}

export default StudentBatches;
