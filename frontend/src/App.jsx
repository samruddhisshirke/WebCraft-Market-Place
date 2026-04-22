import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';


import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VendorDashboard from './pages/VendorDashboard';
import PostProjectPage from './pages/PostProjectPage';
import MarketplacePage from './pages/MarketplacePage';
import DeveloperProfile from './pages/DeveloperProfile';
import ChatPage from './pages/ChatPage';

// Spin keyframe injection
const spinStyle = document.createElement('style');
spinStyle.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(spinStyle);

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <div className="app-wrapper">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={user ? <Navigate to={user.role === 'vendor' ? '/vendor/dashboard' : '/developer/marketplace'} /> : <LoginPage />} />
          <Route path="/register" element={user ? <Navigate to={user.role === 'vendor' ? '/vendor/dashboard' : '/developer/marketplace'} /> : <RegisterPage />} />

          <Route path="/vendor/dashboard" element={
            <ProtectedRoute role="vendor"><VendorDashboard /></ProtectedRoute>
          } />
          <Route path="/vendor/post-project" element={
            <ProtectedRoute role="vendor"><PostProjectPage /></ProtectedRoute>
          } />

          <Route path="/developer/marketplace" element={
            <ProtectedRoute role="developer"><MarketplacePage /></ProtectedRoute>
          } />
          <Route path="/developer/profile" element={
            <ProtectedRoute role="developer"><DeveloperProfile /></ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <ToastProvider>
        <div className="bg-scene" />
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
