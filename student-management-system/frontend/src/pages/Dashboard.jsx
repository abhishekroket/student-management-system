function Dashboard({
  currentUser,
  isAdmin,
  students,
  subjects,
  marks,
  attendance,
  onViewStudents,
}) {
  const displayName = currentUser.full_name || currentUser.username;

  return (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h2>Welcome, {displayName} 👋</h2>
          <p>
            {isAdmin
              ? 'Manage students, subjects, marks, and attendance in one place.'
              : 'View your profile, subjects, marks, and attendance.'}
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {isAdmin && (
          <div className="stat-card">
            <div className="stat-icon blue">♙</div>
            <p>Total Students</p>
            <h3>{students.length}</h3>
            <span>Registered students</span>
          </div>
        )}

        <div className="stat-card">
          <div className="stat-icon purple">▤</div>
          <p>Total Subjects</p>
          <h3>{subjects.length}</h3>
          <span>Available subjects</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">✎</div>
          <p>Marks Records</p>
          <h3>{marks.length}</h3>
          <span>{isAdmin ? 'Records in the database' : 'Your marks records'}</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">◷</div>
          <p>Attendance Records</p>
          <h3>{attendance.length}</h3>
          <span>{isAdmin ? 'Recorded attendance entries' : 'Your attendance entries'}</span>
        </div>
      </div>

      <div className="section-heading">
        <h2>{isAdmin ? 'Student Directory' : 'My Profile'}</h2>

        {isAdmin && (
          <button type="button" onClick={onViewStudents}>
            View all →
          </button>
        )}
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Roll Number</th>
              <th>Student Name</th>
              <th>Course</th>
              <th>Semester</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>{student.roll_number}</td>
                <td>{student.full_name}</td>
                <td>{student.course}</td>
                <td>{student.semester}</td>
                <td>
                  <span className="badge present">Registered</span>
                </td>
              </tr>
            ))}

            {students.length === 0 && (
              <tr>
                <td colSpan="5">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Dashboard;
