import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import { FaceLogin } from './components/FaceLogin';
import Landing from './pages/Landing';
import './styles/App.css';

const AppContent = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<FaceLogin />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Nova Barter System</h1>
        <div className="user-info">
          <span>{user?.first_name} {user?.last_name}</span>
          <span className="cooperative">{user?.cooperative_name}</span>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </header>
      <nav className="app-nav">
        <ul>
          <li><a href="/dashboard">Dashboard</a></li>
          <li><a href="/transactions">Transactions</a></li>
          <li><a href="/credit-line">Credit Line</a></li>
          <li><a href="/medical">Medical Advice</a></li>
          <li><a href="/offers">Offers</a></li>
        </ul>
      </nav>
      <main className="app-main">
        {/* Routes will be added here */}
        <div className="placeholder">
          Welcome to Nova Barter System
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
