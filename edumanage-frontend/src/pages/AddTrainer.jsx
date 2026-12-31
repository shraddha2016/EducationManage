
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import './AddTrainer.css'

function AddTrainer() {
  const navigate = useNavigate()

  const [trainer, setTrainer] = useState({
    name: '',
    email: '',
    phone: '',
    specialization: '',
    status: 'Active'
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleChange = (e) => {
    setTrainer({
      ...trainer,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const response = await apiFetch('http://localhost:8080/trainer/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(trainer)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Trainer registration failed')
      }

      alert('Trainer Registration Successful!')

      setTrainer({
        name: '',
        email: '',
        phone: '',
        specialization: '',
        status: 'Active'
      })

      navigate('/admin/trainers')

    } catch (error) {
      console.error('Add Trainer Error:', error)
      setMessage(error.message || 'Unable to register trainer.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-trainer-page">
      <div className="add-trainer-form">
        <h1>Trainer Registration</h1>
        <p>Enter Trainer Details</p>

        <form onSubmit={handleSubmit}>

          <label>Trainer Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter trainer name"
            value={trainer.name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter email address"
            value={trainer.email}
            onChange={handleChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter phone number"
            value={trainer.phone}
            onChange={handleChange}
            required
          />

          <label>Specialization</label>
          <input
            type="text"
            name="specialization"
            placeholder="Example: Java Full Stack"
            value={trainer.specialization}
            onChange={handleChange}
            required
          />

          <label>Status</label>
          <select
            name="status"
            value={trainer.status}
            onChange={handleChange}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {message && (
            <p style={{ color: 'red' }}>{message}</p>
          )}

          <div className="registration-buttons">
            <button
              type="submit"
              className="register-btn"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Submit'}
            </button>

            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate('/admin/trainers')}
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default AddTrainer
