import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { JoinGroupModal } from './components/JoinGroupModal';
import { useApp } from './context/AppContext';

const JoinGroupHandler: React.FC = () => {
  const { inviteCode } = useParams<{ inviteCode: string }>();
  const { joinGroup } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (inviteCode) {
      setIsModalOpen(true);
    }
  }, [inviteCode]);

  const handleJoinGroup = async (groupId: string) => {
    return await joinGroup(groupId);
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <Dashboard />
      <JoinGroupModal
        isOpen={isModalOpen}
        onClose={handleClose}
        groupId={inviteCode || null}
        onJoinGroup={handleJoinGroup}
      />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppProvider>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </AppProvider>
              </ProtectedRoute>
            }
          />
          <Route
            path="/join/:inviteCode"
            element={
              <ProtectedRoute>
                <AppProvider>
                  <Layout>
                    <JoinGroupHandler />
                  </Layout>
                </AppProvider>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;