import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import DashboardLayout from './layouts/DashboardLayout';
import useAuthStore from './store/useAuthStore';

import Campaigns from './pages/Campaigns';
import Products from './pages/Products';
import Reports from './pages/Reports';
import Sessions from './pages/Sessions';
import Settings from './pages/Settings';
import Affiliates from './pages/Affiliates';
import AffiliateProfile from './pages/AffiliateProfile';

const ProtectedRoute = ({ children }) => {
  const { token } = useAuthStore();
  if (!token) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route path="/dashboard/*" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/products" element={<Products />} />
                <Route path="/campaigns" element={<Campaigns />} />
                <Route path="/affiliates" element={<Affiliates />} />
                <Route path="/affiliates/:id" element={<AffiliateProfile />} />
                <Route path="/sessions" element={<Sessions />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;
