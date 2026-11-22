function AttendancePage({ attendance }) {
  return (
    <>
      <h2>Attendance</h2>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Subject</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {attendance.map((record) => (
              <tr key={record.id}>
                <td>
                  {record.roll_number
                    ? `${record.roll_number} - ${record.student_name}`
                    : record.student}
                </td>
                <td>
                  {record.subject_code
                    ? `${record.subject_code} - ${record.subject_name}`
                    : record.subject}
                </td>
                <td>{record.date}</td>
                <td>
                  <span className={`badge ${record.status}`}>{record.status}</span>
                </td>
              </tr>
            ))}

            {attendance.length === 0 && (
              <tr>
                <td colSpan="4">No attendance records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default AttendancePage;
