function MarksPage({ marks }) {
  return (
    <>
      <h2>Marks</h2>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Subject</th>
              <th>Internal</th>
              <th>External</th>
              <th>Total</th>
              <th>Grade</th>
            </tr>
          </thead>

          <tbody>
            {marks.map((mark) => (
              <tr key={mark.id}>
                <td>
                  {mark.roll_number
                    ? `${mark.roll_number} - ${mark.student_name}`
                    : mark.student}
                </td>
                <td>
                  {mark.subject_code
                    ? `${mark.subject_code} - ${mark.subject_name}`
                    : mark.subject}
                </td>
                <td>{mark.internal_marks}</td>
                <td>{mark.external_marks}</td>
                <td>{mark.total_marks}</td>
                <td>
                  <span className="badge">{mark.grade}</span>
                </td>
              </tr>
            ))}

            {marks.length === 0 && (
              <tr>
                <td colSpan="6">No marks records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default MarksPage;
