
import { BrowserRouter, Routes, Route, NavLink, Navigate, Outlet } from 'react-router-dom'
import { apiFetch } from './api'
import Home from './pages/Home.jsx'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Trainers from './pages/Trainers'
import Batches from './pages/Batches'
import Attendance from './pages/Attendance'
import Tasks from './pages/Tasks'
import Submissions from './pages/Submissions.jsx'
import Login from './pages/Login.jsx'
import AddTrainer from './pages/AddTrainer.jsx'
import AddStudent from './pages/AddStudent.jsx'

import TrainerDashboard from './pages/TrainerDashboard'
import TrainerBatches from './pages/TrainerBatches'
import TrainerStudents from './pages/TrainerStudents'
import TrainerAttendance from './pages/TrainerAttendance'
import TrainerTasks from './pages/TrainerTasks'
import TrainerSubmissions from './pages/TrainerSubmissions'

import StudentDashboard from './pages/StudentDashboard'
import StudentBatches from './pages/StudentBatches'
import StudentAttendance from './pages/StudentAttendance'
import StudentTasks from './pages/StudentTasks'
import StudentSubmitTask from './pages/StudentSubmitTask'
import StudentResults from './pages/StudentResults'

import './App.css'


// Login and Role Protection
function ProtectedRoute({ allowedRole }) {
  const user = JSON.parse(localStorage.getItem('eduUser') || 'null')

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== allowedRole) {
    if (user.role === 'Admin') return <Navigate to="/admin/dashboard" replace />
    if (user.role === 'Trainer') return <Navigate to="/trainer/dashboard" replace />
    if (user.role === 'Student') return <Navigate to="/student/dashboard" replace />

    return <Navigate to="/login" replace />
  }

  return <Outlet />
}


// Backend Session Logout
async function handleLogout() {
  const user = JSON.parse(localStorage.getItem('eduUser') || 'null')

  let url = ''

  if (user?.role === 'Admin') {
    url = 'http://localhost:8080/admin/logout'
  } else if (user?.role === 'Trainer') {
    url = 'http://localhost:8080/trainer/logout'
  } else if (user?.role === 'Student') {
    url = 'http://localhost:8080/student/logout'
  }

  try {
    if (url) {
      await apiFetch(url, {
        method: 'POST',
        credentials: 'include'
      })
    }
  } catch (error) {
    console.error('Logout error:', error)
  } finally {
    localStorage.removeItem('eduUser')
    window.location.href = '/login'
  }
}


function App() {

  const trainerUser = JSON.parse(localStorage.getItem('eduUser') || 'null') || {}
  const studentUser = JSON.parse(localStorage.getItem('eduUser') || 'null') || {}
  const adminUser = JSON.parse(localStorage.getItem('eduUser') || 'null') || {}

  return (
    <BrowserRouter>

      <Routes>

        {/* HOME */}
        <Route path="/" element={<Home />} />

        {/* LOGIN */}
        <Route path="/login" element={<Login />} />


        {/* ADMIN PROTECTED ROUTES */}
        <Route element={<ProtectedRoute allowedRole="Admin" />}>

          <Route path="/admin/*" element={

            <div className="app-container">

              <aside className="sidebar">

                <h2 className="logo">EduManage</h2>
                <p className="menu-title">MAIN MENU</p>

                <nav>
                  <NavLink to="/admin/dashboard">📊 Dashboard</NavLink>
                  <NavLink to="/admin/students">👨‍🎓 Students</NavLink>
                  <NavLink to="/admin/trainers">👨‍🏫 Trainers</NavLink>
                  <NavLink to="/admin/batches">📚 Batches</NavLink>
                  <NavLink to="/admin/attendance">📅 Attendance Overview</NavLink>
                  <NavLink to="/admin/tasks">📋 Tasks Overview</NavLink>
                  <NavLink to="/admin/submissions">📂 Submissions Overview</NavLink>
                </nav>

                <div className="sidebar-bottom">
                  <a href="/login" onClick={(e) => {
                    e.preventDefault()
                    handleLogout()
                  }}>
                    🚪 Logout
                  </a>
                </div>

              </aside>


              <main className="main-content">

                <header className="topbar">

                  <div>
                    <h2>EduManage</h2>
                    <p>Institute Management System</p>
                  </div>

                  <div className="admin-profile">
                    <span>{adminUser.email || 'Admin'}</span>
                    <div className="profile-icon">
                      {adminUser.name ? adminUser.name.charAt(0).toUpperCase() : 'A'}
                    </div>
                  </div>

                </header>


                <Routes>
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="students" element={<Students />} />
                  <Route path="add-student" element={<AddStudent />} />
                  <Route path="trainers" element={<Trainers />} />
                  <Route path="add-trainer" element={<AddTrainer />} />
                  <Route path="batches" element={<Batches />} />
                  <Route path="attendance" element={<Attendance />} />
                  <Route path="tasks" element={<Tasks />} />
                  <Route path="submissions" element={<Submissions />} />
                  <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                </Routes>

              </main>

            </div>

          } />

        </Route>


        {/* TRAINER PROTECTED ROUTES */}
        <Route element={<ProtectedRoute allowedRole="Trainer" />}>

          <Route path="/trainer/*" element={

            <div className="app-container">

              <aside className="sidebar">

                <h2 className="logo">EduManage</h2>
                <p className="menu-title">TRAINER MENU</p>

                <nav>
                  <NavLink to="/trainer/dashboard">📊 Dashboard</NavLink>
                  <NavLink to="/trainer/batches">📚 My Batches</NavLink>
                  <NavLink to="/trainer/students">👨‍🎓 My Students</NavLink>
                  <NavLink to="/trainer/attendance">📅 Attendance</NavLink>
                  <NavLink to="/trainer/tasks">📋 Tasks</NavLink>
                  <NavLink to="/trainer/submissions">📂 Submissions</NavLink>
                </nav>

                <div className="sidebar-bottom">
                  <a href="/login" onClick={(e) => {
                    e.preventDefault()
                    handleLogout()
                  }}>
                    🚪 Logout
                  </a>
                </div>

              </aside>


              <main className="main-content">

                <header className="topbar">

                  <div>
                    <h2>EduManage</h2>
                    <p>Trainer Panel</p>
                  </div>
<div className="admin-profile">
  <span>{trainerUser.email || ''}</span>

  <div className="profile-icon">
    {trainerUser.name
      ? trainerUser.name.charAt(0).toUpperCase()
      : 'T'}
  </div>
</div>

                </header>


                <Routes>
                  <Route path="dashboard" element={<TrainerDashboard />} />
                  <Route path="batches" element={<TrainerBatches />} />
                  <Route path="students" element={<TrainerStudents />} />
                  <Route path="attendance" element={<TrainerAttendance />} />
                  <Route path="tasks" element={<TrainerTasks />} />
                  <Route path="submissions" element={<TrainerSubmissions />} />
                  <Route path="*" element={<Navigate to="/trainer/dashboard" replace />} />
                </Routes>

              </main>

            </div>

          } />

        </Route>


        {/* STUDENT PROTECTED ROUTES */}
        <Route element={<ProtectedRoute allowedRole="Student" />}>

          <Route path="/student/*" element={

            <div className="app-container">

              <aside className="sidebar">

                <h2 className="logo">EduManage</h2>
                <p className="menu-title">STUDENT MENU</p>

                <nav>
                  <NavLink to="/student/dashboard">📊 Dashboard</NavLink>
                  <NavLink to="/student/batches">📚 My Batches</NavLink>
                  <NavLink to="/student/attendance">📅 My Attendance</NavLink>
                  <NavLink to="/student/tasks">📋 My Tasks</NavLink>
                  <NavLink to="/student/submit-task">📤 Submit Task</NavLink>
                  <NavLink to="/student/results">📊 My Results</NavLink>
                </nav>

                <div className="sidebar-bottom">
                  <a href="/login" onClick={(e) => {
                    e.preventDefault()
                    handleLogout()
                  }}>
                    🚪 Logout
                  </a>
                </div>

              </aside>


              <main className="main-content">

                <header className="topbar">

                  <div>
                    <h2>EduManage</h2>
                    <p>Student Panel</p>
                  </div>

                      <div className="admin-profile">
        <span>{studentUser.email || ''}</span>

        <div className="profile-icon">
          {studentUser.name
            ? studentUser.name.charAt(0).toUpperCase()
            : 'S'}
        </div>
      </div>

                </header>


                <Routes>
                  <Route path="dashboard" element={<StudentDashboard />} />
                  <Route path="batches" element={<StudentBatches />} />
                  <Route path="attendance" element={<StudentAttendance />} />
                  <Route path="tasks" element={<StudentTasks />} />
                  <Route path="submit-task" element={<StudentSubmitTask />} />
                  <Route path="results" element={<StudentResults />} />
                  <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
                </Routes>

              </main>

            </div>

          } />

        </Route>


        {/* UNKNOWN PAGE */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>

    </BrowserRouter>
  )
}

export default App
