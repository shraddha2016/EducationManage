
import { useEffect, useState } from 'react'
import { apiFetch } from '../api'
import './TrainerTasks.css'

function TrainerTasks() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {}

  const [tasks, setTasks] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [batches, setBatches] = useState([])
  const [showForm, setShowForm] = useState(false)

  const [task, setTask] = useState({
    title: '',
    batch: '',
    description: '',
    dueDate: ''
  })

  // Load trainer batches
  useEffect(() => {
    if (!user.id) return

    apiFetch(`http://localhost:8080/batch/trainer/${user.id}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load batches')
        return res.json()
      })
      .then(data => {
        setBatches(data)

        if (data.length > 0) {
          setTask(prev => ({
            ...prev,
            batch: String(data[0].batchId)
          }))
        }
      })
      .catch(error => console.error(error))
  }, [])

  // Load trainer tasks
  const loadTasks = () => {
    if (!user.id) return

    apiFetch(`http://localhost:8080/task/trainer/${user.id}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load tasks')
        return res.json()
      })
      .then(data => setTasks(data))
      .catch(error => console.error(error))
  }

  // Load student submissions
  const loadSubmissions = () => {
    if (!user.id) return

    apiFetch(`http://localhost:8080/submission/trainer/${user.id}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load submissions')
        return res.json()
      })
      .then(data => setSubmissions(data))
      .catch(error => console.error('Submission Error:', error))
  }

  useEffect(() => {
    loadTasks()
    loadSubmissions()
  }, [])

  const handleChange = (e) => {
    setTask({ ...task, [e.target.name]: e.target.value })
  }

  // Create task
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!task.batch) {
      alert('Please select a batch')
      return
    }

    try {
      const response = await apiFetch('http://localhost:8080/task/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          taskTitle: task.title,
          taskDescription: task.description,
          dueDate: task.dueDate,
          batch: {
            batchId: Number(task.batch)
          },
          trainer: {
            trainerId: user.id
          }
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.message || 'Unable to assign task')
      }

      await response.json()

      alert('Task assigned successfully!')

      setTask({
        title: '',
        batch: batches.length > 0 ? String(batches[0].batchId) : '',
        description: '',
        dueDate: ''
      })

      setShowForm(false)
      loadTasks()

    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  // Delete task
  const handleDelete = async (taskId) => {

    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      const response = await apiFetch(
        `http://localhost:8080/task/delete/${taskId}`,
        { method: 'DELETE' }
      )

      if (!response.ok) {
        throw new Error('Unable to delete task')
      }

      alert('Task deleted successfully!')
      loadTasks()
      loadSubmissions()

    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  // Count active tasks
  const activeTasks = tasks.filter(
    t => t.status?.toUpperCase() === 'ASSIGNED' ||
         t.status?.toUpperCase() === 'ACTIVE'
  ).length

  // Count successfully submitted tasks
  const completedTasks = submissions.filter(
    s => s.status?.toUpperCase() === 'SUBMITTED' ||
         s.status?.toUpperCase() === 'GRADED'
  ).length

  return (
    <div className="trainer-tasks-page">

      <div className="trainer-tasks-header">
        <div>
          <h1>Tasks Management</h1>
          <p>Create and manage tasks for your assigned batches.</p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          disabled={batches.length === 0}
        >
          + Create New Task
        </button>
      </div>

      <div className="trainer-task-summary">

        <div className="trainer-task-card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="trainer-task-card">
          <h3>Active Tasks</h3>
          <h2>{activeTasks}</h2>
        </div>

        <div className="trainer-task-card">
          <h3>Completed Tasks</h3>
          <h2>{completedTasks}</h2>
        </div>

      </div>

      {showForm && (
        <div className="trainer-task-form-section">

          <h2>Create New Task</h2>

          <form onSubmit={handleSubmit}>

            <label>Task Title</label>
            <input
              type="text"
              name="title"
              value={task.title}
              onChange={handleChange}
              placeholder="Enter task title"
              required
            />

            <label>Select Batch</label>
            <select
              name="batch"
              value={task.batch}
              onChange={handleChange}
              required
            >
              {batches.map(batch => (
                <option key={batch.batchId} value={batch.batchId}>
                  {batch.batchName}
                </option>
              ))}
            </select>

            <label>Task Description</label>
            <textarea
              name="description"
              value={task.description}
              onChange={handleChange}
              placeholder="Enter task details"
              rows="4"
              required
            />

            <label>Due Date</label>
            <input
              type="date"
              name="dueDate"
              value={task.dueDate}
              min={new Date().toLocaleDateString('en-CA')}
              onChange={handleChange}
              required
            />

            <div className="trainer-task-form-buttons">
              <button type="submit">Assign Task</button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="trainer-task-table-section">

        <h2>Assigned Tasks</h2>

        <div className="trainer-task-table-container">

          <table>
            <thead>
              <tr>
                <th>Task ID</th>
                <th>Task Title</th>
                <th>Batch</th>
                <th>Description</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {tasks.length > 0 ? (
                tasks.map(t => (
                  <tr key={t.taskId}>
                    <td>{t.taskId}</td>
                    <td>{t.taskTitle}</td>
                    <td>{t.batch?.batchName}</td>
                    <td>{t.taskDescription}</td>
                    <td>{t.dueDate}</td>
                    <td>
                      <span className={`trainer-task-status ${(t.status || '').toLowerCase()}`}>
                        {t.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="trainer-task-delete"
                        onClick={() => handleDelete(t.taskId)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">No tasks assigned yet.</td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

    </div>
  )
}

export default TrainerTasks
