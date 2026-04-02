import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { useState } from 'react';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Sidebar from './components/layout/Sidebar';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Subscribe from './pages/Subscribe';
import Charities from './pages/Charities';
import Winners from './pages/Winners';
import Draws from './pages/Draws';

// Protected Pages
import Dashboard from './pages/Dashboard';
import Scores from './pages/Scores';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import DrawManagement from './pages/admin/DrawManagement';
import CharityManagement from './pages/admin/CharityManagement';
import WinnerVerification from './pages/admin/WinnerVerification';
import Reports from './pages/admin/Reports';

function AppContent() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  const isDashboardPage = ['/dashboard', '/scores', '/profile', '/draws'].includes(location.pathname) || location.pathname.startsWith('/admin');
  const isPublicPage = !isAuthPage && !isDashboardPage;

  return (
    <>
      {!isAuthPage && <Navbar />}

      {isDashboardPage ? (
        <div className="dashboard-layout">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="dashboard-main">
            <button
              className="mobile-sidebar-toggle"
              onClick={() => setSidebarOpen(true)}
              style={{
                display: 'none',
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                zIndex: 100,
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'var(--gradient-primary)',
                color: 'white',
                fontSize: '1.5rem',
                boxShadow: 'var(--shadow-glow-primary)',
                border: 'none',
                cursor: 'pointer',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ☰
            </button>
            <Routes>
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/scores" element={<ProtectedRoute><Scores /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/draws" element={<ProtectedRoute><Draws /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute requireAdmin><UserManagement /></ProtectedRoute>} />
              <Route path="/admin/draws" element={<ProtectedRoute requireAdmin><DrawManagement /></ProtectedRoute>} />
              <Route path="/admin/charities" element={<ProtectedRoute requireAdmin><CharityManagement /></ProtectedRoute>} />
              <Route path="/admin/winners" element={<ProtectedRoute requireAdmin><WinnerVerification /></ProtectedRoute>} />
              <Route path="/admin/reports" element={<ProtectedRoute requireAdmin><Reports /></ProtectedRoute>} />
            </Routes>
          </main>
          <style>{`
            @media (max-width: 768px) {
              .mobile-sidebar-toggle { display: flex !important; }
            }
          `}</style>
        </div>
      ) : (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/subscribe" element={<Subscribe />} />
          <Route path="/charities" element={<Charities />} />
          <Route path="/winners" element={<Winners />} />
        </Routes>
      )}

      {isPublicPage && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#16162A',
              color: '#E8E8F0',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
            },
          }}
        />
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
