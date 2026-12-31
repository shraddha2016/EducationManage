
import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import './StudentTasks.css';

function StudentTasks() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {};

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    if (!user.id) {
      setLoading(false);
      return;
    }

    const fetchTasks = async () => {
      try {
        // Student batch details
        const batchResponse = await apiFetch(
          `http://localhost:8080/student/batch-details/${user.id}`
        );

        if (!batchResponse.ok) {
          throw new Error('Batch details not found');
        }

        const batch = await batchResponse.json();

        if (!batch) {
          setTasks([]);
          return;
        }

        // Batch tasks and student submissions
        const [taskResponse, submissionResponse] = await Promise.all([
          apiFetch(`http://localhost:8080/task/batch/${batch.batchId}`),
          apiFetch(`http://localhost:8080/submission/student/${user.id}`)
        ]);

        if (!taskResponse.ok || !submissionResponse.ok) {
          throw new Error('Unable to fetch tasks');
        }

        const taskData = await taskResponse.json();
        const submissionData = await submissionResponse.json();

        const submittedTaskIds = submissionData
          .filter(item => item.task)
          .map(item => item.task.taskId);

        const updatedTasks = taskData.map(task => ({
          ...task,
          submissionStatus: submittedTaskIds.includes(task.taskId)
            ? 'Submitted'
            : 'Pending'
        }));

        setTasks(updatedTasks);

      } catch (error) {
        console.error('Student Tasks Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();

  }, [user.id]);

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const pendingCount = tasks.filter(
    task => task.submissionStatus === 'Pending'
  ).length;

  const submittedCount = tasks.filter(
    task => task.submissionStatus === 'Submitted'
  ).length;

  return (
    <div className="student-tasks-page">

      <h1>My Tasks</h1>
      <p>View all tasks assigned by your trainer.</p>

      <div className="student-task-summary">

        <div className="student-task-card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="student-task-card">
          <h3>Pending</h3>
          <h2>{pendingCount}</h2>
        </div>

        <div className="student-task-card">
          <h3>Submitted</h3>
          <h2>{submittedCount}</h2>
        </div>

      </div>

      <div className="student-task-table">

        <h2>Assigned Tasks</h2>

        {loading ? (
          <p>Loading tasks...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Task Title</th>
                <th>Description</th>
                <th>Assigned Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {tasks.length > 0 ? (
                tasks.map((task, index) => (
                  <tr key={task.taskId}>
                    <td>{index + 1}</td>
                    <td>{task.taskTitle}</td>
                    <td>{task.taskDescription}</td>
                    <td>{formatDate(task.assignedDate)}</td>
                    <td>{formatDate(task.dueDate)}</td>
                    <td>
                      <span className={`student-task-status ${task.submissionStatus.toLowerCase()}`}>
                        {task.submissionStatus}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">No tasks assigned yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}

      </div>

    </div>
  );
}

export default StudentTasks;
