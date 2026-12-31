
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './Tasks.css'

function Tasks() {
  const [filter, setFilter] = useState('All')
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('http://localhost:8080/task/all')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch tasks')
        }
        return response.json()
      })
      .then(data => {
        setTasks(data)
        setLoading(false)
      })
      .catch(error => {
        console.error('Error fetching tasks:', error)
        setLoading(false)
      })
  }, [])

  const completed = tasks.filter(
    task => task.status?.toLowerCase() === 'completed'
  ).length

  const pending = tasks.filter(
    task => task.status?.toLowerCase() !== 'completed'
  ).length

  const filteredTasks = filter === 'All'
    ? tasks
    : tasks.filter(task =>
        task.status?.toLowerCase() === filter.toLowerCase()
      )

  if (loading) {
    return <div className="tasks-page">Loading tasks...</div>
  }

  return (
    <div className="tasks-page">

      <div className="tasks-header">
        <div>
          <h1>Task Overview</h1>
          <p>Monitor all tasks assigned by trainers</p>
        </div>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="task-filter"
        >
          <option value="All">All Tasks</option>
          <option value="Assigned">Assigned</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="task-summary">

        <div className="task-card">
          <div className="task-icon">📋</div>
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="task-card">
          <div className="task-icon">✅</div>
          <h3>Completed Tasks</h3>
          <h2 className="task-completed">{completed}</h2>
        </div>

        <div className="task-card">
          <div className="task-icon">⏳</div>
          <h3>Pending Tasks</h3>
          <h2 className="task-pending">{pending}</h2>
        </div>

        <div className="task-card">
          <div className="task-icon">📌</div>
          <h3>Assigned Tasks</h3>
          <h2 className="task-assigned">
            {tasks.filter(task =>
              task.status?.toLowerCase() === 'assigned'
            ).length}
          </h2>
        </div>

      </div>

      <div className="task-table-section">

        <h2>All Assigned Tasks</h2>

        <div className="task-table-container">
          <table className="task-table">

            <thead>
              <tr>
                <th>Task ID</th>
                <th>Task Title</th>
                <th>Batch</th>
                <th>Trainer</th>
                <th>Assigned Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredTasks.length > 0 ? (
                filteredTasks.map(task => (
                  <tr key={task.taskId}>
                    <td>{task.taskId}</td>
                    <td>{task.taskTitle}</td>
                    <td>{task.batch?.batchName || 'N/A'}</td>
                    <td>{task.trainer?.name || 'N/A'}</td>
                    <td>{task.assignedDate || 'N/A'}</td>
                    <td>{task.dueDate || 'N/A'}</td>
                    <td>
                      <span className={`task-status ${
                        task.status?.toLowerCase() === 'completed'
                          ? 'completed'
                          : 'assigned'
                      }`}>
                        {task.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-task">
                    No tasks found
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

export default Tasks
