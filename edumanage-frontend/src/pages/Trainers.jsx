
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import './Trainers.css'

function Trainers() {
  const navigate = useNavigate()

  const [trainers, setTrainers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showEdit, setShowEdit] = useState(false)

  const [editTrainer, setEditTrainer] = useState({
    trainerId: '',
    name: '',
    email: '',
    phone: '',
    specialization: '',
    status: 'Active'
  })

  // Fetch Trainers from Database
  const fetchTrainers = () => {
    apiFetch('http://localhost:8080/trainer/all')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch trainers')
        }
        return response.json()
      })
      .then(data => {
        setTrainers(data)
        setLoading(false)
        setError('')
      })
      .catch(error => {
        console.error('Trainer API Error:', error)
        setError('Unable to load trainers. Check backend connection.')
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchTrainers()
  }, [])

  const handleEdit = (trainer) => {
    setEditTrainer({ ...trainer })
    setShowEdit(true)
  }

  const handleChange = (e) => {
    setEditTrainer({
      ...editTrainer,
      [e.target.name]: e.target.value
    })
  }

 
const handleUpdate = async (e) => {
  e.preventDefault()

  try {
    const response = await apiFetch(
      `http://localhost:8080/trainer/update/${editTrainer.trainerId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editTrainer)
      }
    )

    if (!response.ok) {
      throw new Error('Trainer update failed')
    }

    const updatedTrainer = await response.json()

    setTrainers(trainers.map(trainer =>
      trainer.trainerId === updatedTrainer.trainerId
        ? updatedTrainer
        : trainer
    ))

    setShowEdit(false)
    alert('Trainer Updated Successfully!')

  } catch (error) {
    console.error('Update Error:', error)
    alert('Unable to update trainer.')
  }
}


  
const handleDelete = async (trainerId) => {
  if (!window.confirm('Are you sure you want to delete this trainer?')) {
    return
  }

  try {
    const response = await apiFetch(
      `http://localhost:8080/trainer/delete/${trainerId}`,
      {
        method: 'DELETE'
      }
    )

    if (!response.ok) {
      throw new Error('Trainer delete failed')
    }

    setTrainers(trainers.filter(
      trainer => trainer.trainerId !== trainerId
    ))

    alert('Trainer Deleted Successfully!')

  } catch (error) {
    console.error('Delete Error:', error)
    alert('Unable to delete trainer.')
  }
}


  return (
    <div className="trainers-page">

      <div className="trainers-header">
        <h1>Registered Trainers</h1>

        <button
          className="add-trainer-btn"
          onClick={() => navigate('/admin/add-trainer')}
        >
          + Add Trainer
        </button>
      </div>

      <div className="trainers-table-section">
        <div className="trainers-table-container">

          <table className="trainers-table">
            <thead>
              <tr>
                <th>Trainer ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Specialization</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading trainers...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" style={{ color: 'red' }}>
                    {error}
                  </td>
                </tr>
              ) : trainers.length > 0 ? (
                trainers.map(trainer => (
                  <tr key={trainer.trainerId}>
                    <td>{trainer.trainerId}</td>
                    <td>{trainer.name}</td>
                    <td>{trainer.email}</td>
                    <td>{trainer.phone}</td>
                    <td>{trainer.specialization}</td>

                    <td>
                      <span className={`trainer-status ${
                        trainer.status === 'Active' ? 'active' : 'inactive'
                      }`}>
                        {trainer.status}
                      </span>
                    </td>

                    <td>
                      <div className="trainer-actions">
                        <button
                          className="trainer-edit-btn"
                          onClick={() => handleEdit(trainer)}
                        >
                          Edit
                        </button>

                        <button
                          className="trainer-delete-btn"
                          onClick={() => handleDelete(trainer.trainerId)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="trainers-empty">
                    No trainers registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        </div>
      </div>

      {showEdit && (
        <div className="trainer-modal-overlay">
          <div className="trainer-modal">
            <h2>Edit Trainer Details</h2>

            <form onSubmit={handleUpdate}>
              <label>Trainer Name</label>
              <input
                type="text"
                name="name"
                value={editTrainer.name}
                onChange={handleChange}
                required
              />

              <label>Email</label>
              <input
                type="email"
                name="email"
                value={editTrainer.email}
                onChange={handleChange}
                required
              />

              <label>Phone</label>
              <input
                type="text"
                name="phone"
                value={editTrainer.phone}
                onChange={handleChange}
                required
              />

              <label>Specialization</label>
              <input
                type="text"
                name="specialization"
                value={editTrainer.specialization}
                onChange={handleChange}
                required
              />

              <label>Status</label>
              <select
                name="status"
                value={editTrainer.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="trainer-modal-actions">
                <button type="submit" className="trainer-save-btn">
                  Update
                </button>

                <button
                  type="button"
                  className="trainer-cancel-btn"
                  onClick={() => setShowEdit(false)}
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

export default Trainers
