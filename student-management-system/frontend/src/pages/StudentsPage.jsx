import { useState } from 'react';
import { api, csrfConfig, formatApiError, isAuthError } from '../api';

const EMPTY_STUDENT_FORM = {
  username: '',
  password: '',
  roll_number: '',
  full_name: '',
  email: '',
  phone: '',
  course: 'B.Tech CSE',
  semester: '1',
};

// Admin-only page: list, search, add, edit and delete students.
function StudentsPage({ students, setStudents }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_STUDENT_FORM });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
  };

  const resetForm = () => {
    setForm({ ...EMPTY_STUDENT_FORM });
    setEditingStudentId(null);
    setShowForm(false);
  };

  const filteredStudents = students.filter((student) => {
    const search = searchTerm.toLowerCase();

    return (
      (student.full_name || '').toLowerCase().includes(search) ||
      (student.roll_number || '').toLowerCase().includes(search) ||
      (student.email || '').toLowerCase().includes(search)
    );
  });

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleToggleForm = () => {
    showMessage('', '');

    if (showForm) {
      resetForm(); // Cancel: also leaves edit mode
    } else {
      setForm({ ...EMPTY_STUDENT_FORM });
      setEditingStudentId(null);
      setShowForm(true);
    }
  };

  const handleEdit = (student) => {
    setEditingStudentId(student.id);
    setForm({
      username: '',
      password: '',
      roll_number: student.roll_number || '',
      full_name: student.full_name || '',
      email: student.email || '',
      phone: student.phone || '',
      course: student.course || '',
      semester: String(student.semester || 1),
    });
    showMessage('', '');
    setShowForm(true);
  };

  // One handler for both "register" and "update".
  const handleSubmit = async (event) => {
    event.preventDefault();
    showMessage('', '');
    setIsSubmitting(true);

    const profile = {
      roll_number: form.roll_number.trim(),
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      course: form.course.trim(),
      semester: Number(form.semester),
    };

    try {
      if (editingStudentId) {
        const response = await api.patch(
          `/api/students/${editingStudentId}/update/`,
          profile,
          await csrfConfig()
        );

        setStudents((previous) =>
          previous.map((student) =>
            student.id === editingStudentId ? response.data : student
          )
        );
        showMessage('Student updated successfully!', 'success');
      } else {
        const response = await api.post(
          '/api/students/create/',
          { ...profile, username: form.username.trim(), password: form.password },
          await csrfConfig()
        );

        setStudents((previous) => [...previous, response.data]);
        showMessage('Student registered successfully!', 'success');
      }

      setSearchTerm('');
      resetForm();
    } catch (err) {
      console.error('Error saving student:', err);
      showMessage(formatApiError(err, 'Unable to save student.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Delete ${student.full_name}? This also removes their login account.`
    );

    if (!confirmed) return;

    setIsDeleting(true);
    showMessage('', '');

    try {
      await api.delete(
        `/api/students/${student.id}/delete/`,
        await csrfConfig()
      );

      setStudents((previous) => previous.filter((item) => item.id !== student.id));
      showMessage('Student deleted successfully.', 'success');
    } catch (err) {
      console.error('Error deleting student:', err);
      showMessage(
        isAuthError(err)
          ? 'Permission denied or your session expired. Please log in again.'
          : formatApiError(err, 'Unable to delete student.'),
        'error'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="students-heading">
        <div>
          <h2>Students</h2>
          <p>Search and manage student records.</p>
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="Search name, roll number, or email..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <button type="button" onClick={handleToggleForm}>
          {showForm ? 'Cancel' : '+ Add Student'}
        </button>
      </div>

      {message && (
        <div
          className={messageType === 'success' ? 'success-box' : 'error-box'}
          role="status"
        >
          {message}
        </div>
      )}

      {showForm && (
        <div className="table-card student-form-card">
          <h2>{editingStudentId ? 'Edit Student' : 'Register New Student'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="student-form-grid">
              {!editingStudentId && (
                <>
                  <label>
                    Username
                    <input
                      type="text"
                      name="username"
                      autoComplete="username"
                      required
                      value={form.username}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Password
                    <input
                      type="password"
                      name="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={form.password}
                      onChange={handleFormChange}
                    />
                  </label>
                </>
              )}

              <label>
                Roll Number
                <input
                  type="text"
                  name="roll_number"
                  required
                  value={form.roll_number}
                  onChange={handleFormChange}
                />
              </label>

              <label>
                Full Name
                <input
                  type="text"
                  name="full_name"
                  required
                  value={form.full_name}
                  onChange={handleFormChange}
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleFormChange}
                />
              </label>

              <label>
                Phone
                <input
                  type="tel"
                  name="phone"
                  required
                  value={form.phone}
                  onChange={handleFormChange}
                />
              </label>

              <label>
                Course
                <input
                  type="text"
                  name="course"
                  required
                  value={form.course}
                  onChange={handleFormChange}
                />
              </label>

              <label>
                Semester
                <select
                  name="semester"
                  required
                  value={form.semester}
                  onChange={handleFormChange}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((semester) => (
                    <option key={semester} value={semester}>
                      Semester {semester}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="student-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Saving...'
                : editingStudentId
                  ? 'Update Student'
                  : 'Register Student'}
            </button>
          </form>
        </div>
      )}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Roll Number</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Course</th>
              <th>Semester</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id}>
                <td>{student.roll_number}</td>
                <td>{student.full_name}</td>
                <td>{student.email}</td>
                <td>{student.course}</td>
                <td>{student.semester}</td>
                <td className="student-actions">
                  <button type="button" onClick={() => handleEdit(student)}>
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => handleDelete(student)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan="6">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default StudentsPage;
