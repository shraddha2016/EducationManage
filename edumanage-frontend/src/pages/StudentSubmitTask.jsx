
import { useEffect, useState } from 'react';
import { apiFetch } from '../api'
import './StudentSubmitTask.css';

function StudentSubmitTask() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {};

  const [tasks, setTasks] = useState([]);
  const [task, setTask] = useState('');
  const [answer, setAnswer] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {

    if (!user.id) {
      setLoading(false);
      return;
    }

    const fetchTasks = async () => {
      try {
        const batchResponse = await apiFetch(
          `http://localhost:8080/student/batch-details/${user.id}`
        );

        if (!batchResponse.ok) {
          throw new Error('Unable to fetch batch');
        }

        const batch = await batchResponse.json();

        if (!batch) {
          setTasks([]);
          return;
        }

        const [taskResponse, submissionResponse] = await Promise.all([
          apiFetch(`http://localhost:8080/task/batch/${batch.batchId}`),
          apiFetch(`http://localhost:8080/submission/student/${user.id}`)
        ]);

        if (!taskResponse.ok || !submissionResponse.ok) {
          throw new Error('Unable to fetch tasks');
        }

        const taskData = await taskResponse.json();
        const submissionData = await submissionResponse.json();

        const submittedIds = submissionData
          .filter(item => item.task)
          .map(item => item.task.taskId);

        const pendingTasks = taskData.filter(
          item => !submittedIds.includes(item.taskId)
        );

        setTasks(pendingTasks);

      } catch (error) {
        console.error('Task Error:', error);
        setMessage('Unable to load assigned tasks.');
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();

  }, [user.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!task || !answer.trim()) {
      setMessage('Please select a task and enter your answer.');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      const response = await apiFetch(
        'http://localhost:8080/submission/submit',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            submissionText: answer,
            task: {
              taskId: Number(task)
            },
            student: {
              sid: user.id
            }
          })
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Submission failed');
      }

      setMessage('Task submitted successfully!');
      setTask('');
      setAnswer('');

      // Remove submitted task from dropdown
      setTasks(previousTasks =>
        previousTasks.filter(item => item.taskId !== Number(task))
      );

    } catch (error) {
      console.error('Submission Error:', error);
      setMessage(error.message || 'Task submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="student-submit-page">

      <h1>Submit Task</h1>
      <p>Submit your assigned task before the due date.</p>

      <div className="student-submit-container">

        <h2>Task Submission Form</h2>

        <form onSubmit={handleSubmit}>

          <div className="student-submit-field">
            <label>Select Task</label>

            <select
              value={task}
              onChange={(e) => setTask(e.target.value)}
              disabled={loading || submitting}
            >
              <option value="">Select Assigned Task</option>

              {tasks.map(item => (
                <option key={item.taskId} value={item.taskId}>
                  {item.taskTitle}
                </option>
              ))}

            </select>
          </div>

          <div className="student-submit-field">
            <label>Write Your Answer</label>

            <textarea
              rows="7"
              placeholder="Enter your task answer here..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className="student-submit-btn"
            disabled={submitting || loading || tasks.length === 0}
          >
            {submitting ? 'Submitting...' : 'Submit Task'}
          </button>

          {message && (
            <p className="student-submit-message">{message}</p>
          )}

          {!loading && tasks.length === 0 && (
            <p>No pending tasks available for submission.</p>
          )}

        </form>

      </div>
    </div>
  );
}

export default StudentSubmitTask;
