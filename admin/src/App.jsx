import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import useAuth from './hooks/useAuth';
import AdminNav from './components/AdminNav';

// Pages
import Dashboard from './pages/Dashboard';
import AdminLogin from './pages/AdminLogin';
import AdminRegister from './pages/AdminRegister';
import ManageEvents from './pages/ManageEvents';
import AddEvent from './pages/AddEvent';
import EditEvent from './pages/EditEvent';
import EventDetails from './pages/EventDetails';
import ManageBookings from './pages/ManageBookings';
import BookingDetails from './pages/BookingDetails';
import ManageUsers from './pages/ManageUsers';
import UserDetails from './pages/UserDetails';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-100">
        <Routes>
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/register" element={<AdminRegister />} />
          
          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <div className="flex">
                  <AdminNav />
                  <div className="flex-1 p-8">
                    <Routes>
                      <Route path="/" element={<Navigate to="/dashboard" />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/events" element={<ManageEvents />} />
                      <Route path="/events/add" element={<AddEvent />} />
                      <Route path="/events/:id/edit" element={<EditEvent />} />
                      <Route path="/events/:id" element={<EventDetails />} />
                      <Route path="/bookings" element={<ManageBookings />} />
                      <Route path="/bookings/:id" element={<BookingDetails />} />
                      <Route path="/users" element={<ManageUsers />} />
                      <Route path="/users/:id" element={<UserDetails />} />
                    </Routes>
                  </div>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
