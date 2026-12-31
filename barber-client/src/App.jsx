import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Register from './components/Register.jsx';
import Login from './components/Login.jsx';
import Home from './components/Home.jsx';
import BarberDetail from './components/BarberDetail.jsx';
import BookService from './components/BookService.jsx';
import MyBookings from './components/MyBookings.jsx';
import BarberDashboard from './components/BarberDashboard.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/barbers/:id" element={<BarberDetail />} />

        <Route
          path="/book/:id"
          element={
            <ProtectedRoute role="user">
              <BookService />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute role="user">
              <MyBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/barber-dashboard"
          element={
            <ProtectedRoute role="barber">
              <BarberDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}