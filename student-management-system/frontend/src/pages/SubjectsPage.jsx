function SubjectsPage({ subjects }) {
  return (
    <>
      <h2>Subjects</h2>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Subject Name</th>
              <th>Course</th>
              <th>Semester</th>
              <th>Credits</th>
            </tr>
          </thead>

          <tbody>
            {subjects.map((subject) => (
              <tr key={subject.id}>
                <td>{subject.code}</td>
                <td>{subject.name}</td>
                <td>{subject.course}</td>
                <td>{subject.semester}</td>
                <td>{subject.credits}</td>
              </tr>
            ))}

            {subjects.length === 0 && (
              <tr>
                <td colSpan="5">No subjects found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default SubjectsPage;
