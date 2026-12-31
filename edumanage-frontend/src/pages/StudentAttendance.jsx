
import { useEffect, useState } from 'react';
import { apiFetch } from '../api'
import './StudentAttendance.css';

function StudentAttendance() {

  const user = JSON.parse(localStorage.getItem('eduUser')) || {};

  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user.id) {
      setLoading(false);
      return;
    }

    apiFetch(`http://localhost:8080/attendance/student/${user.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Attendance not found');
        }
        return response.json();
      })
      .then(data => setAttendance(data))
      .catch(error => console.error('Attendance Error:', error))
      .finally(() => setLoading(false));

  }, [user.id]);

  const totalClasses = attendance.length;

  const presentCount = attendance.filter(
    item => item.status?.toUpperCase() === 'PRESENT'
  ).length;

  const absentCount = attendance.filter(
    item => item.status?.toUpperCase() === 'ABSENT'
  ).length;

  const attendancePercentage = totalClasses > 0
    ? Math.round((presentCount / totalClasses) * 100)
    : 0;

  return (
    <div className="student-attendance-page">

      <h1>My Attendance</h1>
      <p>View your daily attendance record and summary.</p>

      <div className="student-attendance-cards">

        <div className="student-attendance-card">
          <h3>Total Classes</h3>
          <h2>{totalClasses}</h2>
        </div>

        <div className="student-attendance-card">
          <h3>Present</h3>
          <h2>{presentCount}</h2>
        </div>

        <div className="student-attendance-card">
          <h3>Absent</h3>
          <h2>{absentCount}</h2>
        </div>

        <div className="student-attendance-card">
          <h3>Attendance</h3>
          <h2>{attendancePercentage}%</h2>
        </div>

      </div>

      <div className="student-attendance-table">

        <h2>Attendance History</h2>

        {loading ? (
          <p>Loading attendance...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Date</th>
                <th>Subject</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {attendance.length > 0 ? (
                attendance.map((item, index) => (
                  <tr key={item.attendanceId}>
                    <td>{index + 1}</td>

                    <td>
                      {item.attendanceDate
                        ? new Date(item.attendanceDate + 'T00:00:00')
                            .toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })
                        : '-'}
                    </td>

                    <td>
                      {item.batch?.courseName || 'N/A'}
                    </td>

                    <td>
                      <span className={`student-attendance-status ${item.status?.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No attendance records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}

      </div>

    </div>
  );
}

export default StudentAttendance;
