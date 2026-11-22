import { useCallback, useEffect, useState } from 'react';
import './App.css';
import { api, csrfConfig, isAuthError } from './api';
import Login from './Login';
import Dashboard from './pages/Dashboard';
import StudentsPage from './pages/StudentsPage';
import SubjectsPage from './pages/SubjectsPage';
import MarksPage from './pages/MarksPage';
import AttendancePage from './pages/AttendancePage';

const ALL_MENU_ITEMS = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'Students', icon: '♙', adminOnly: true },
  { name: 'Subjects', icon: '▤' },
  { name: 'Marks', icon: '✎' },
  { name: 'Attendance', icon: '◷' },
];

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [activePage, setActivePage] = useState('Dashboard');
  const [error, setError] = useState('');

  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);

  // On first load, check whether the browser already has a valid session.
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const response = await api.get('/api/auth/me/');
        setCurrentUser(response.data);
      } catch {
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    };

    checkLogin();
  }, []);

  const clearData = () => {
    setStudents([]);
    setSubjects([]);
    setMarks([]);
    setAttendance([]);
    setError('');
    setActivePage('Dashboard');
  };

  // The API only returns what the logged-in user is allowed to see.
  const fetchData = useCallback(async () => {
    try {
      setError('');

      const [studentsRes, subjectsRes, marksRes, attendanceRes] =
        await Promise.all([
          api.get('/api/students/'),
          api.get('/api/subjects/'),
          api.get('/api/subjects/marks/'),
          api.get('/api/attendance/'),
        ]);

      setStudents(studentsRes.data);
      setSubjects(subjectsRes.data);
      setMarks(marksRes.data);
      setAttendance(attendanceRes.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);

      if (isAuthError(err)) {
        // Session expired: go back to the login screen.
        setCurrentUser(null);
        return;
      }

      setError(
        'Unable to load data. Please check that the API server is running and try again.'
      );
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchData();
    }
  }, [currentUser, fetchData]);

  const handleLoginSuccess = (user) => {
    clearData();
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    try {
      await api.post('/api/auth/logout/', {}, await csrfConfig());
    } catch (err) {
      console.error('Logout request failed:', err);
    } finally {
      clearData();
      setCurrentUser(null);
    }
  };

  if (authChecking) {
    return <p className="loading">Checking login...</p>;
  }

  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const isAdmin = currentUser.role === 'admin';
  const displayName = currentUser.full_name || currentUser.username;
  const menuItems = ALL_MENU_ITEMS.filter((item) => isAdmin || !item.adminOnly);

  const renderContent = () => {
    switch (activePage) {
      case 'Students':
        return isAdmin ? (
          <StudentsPage students={students} setStudents={setStudents} />
        ) : null;

      case 'Subjects':
        return <SubjectsPage subjects={subjects} />;

      case 'Marks':
        return <MarksPage marks={marks} />;

      case 'Attendance':
        return <AttendancePage attendance={attendance} />;

      default:
        return (
          <Dashboard
            currentUser={currentUser}
            isAdmin={isAdmin}
            students={students}
            subjects={subjects}
            marks={marks}
            attendance={attendance}
            onViewStudents={() => setActivePage('Students')}
          />
        );
    }
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>

          <div>
            <h2>StudentHub</h2>
            <span>Management System</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="profile-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{displayName}</strong>
            <span>{isAdmin ? 'Administrator' : 'Student'}</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / {activePage}</p>
            <h1>{activePage}</h1>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Signed in as {currentUser.username}</span>

            <button type="button" className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        {error ? (
          <div className="error-box">{error}</div>
        ) : (
          <div className="page-content">{renderContent()}</div>
        )}
      </main>
    </div>
  );
}

export default App;
