// src/App.js
import '@fortawesome/fontawesome-free/css/all.min.css';
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/NavbarWithSearch";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import SearchPage from "./pages/SearchPage";
import LawyerProfile from "./pages/LawyerProfile";
import Login from "./pages/Login";
import Register from "./pages/RegisterPage";
import UserProfile from "./pages/UserProfile";
import About from "./pages/About";
import BookAppointment from "./pages/BookAppointment";
import AdminDashboard from "./pages/Admin";
import LawArticles from "./pages/LawArticles";
import LawyerDashboard from "./pages/LawyerDashboard";

// Footer Pages
import ForClients from "./pages/ForClients";
import ForLawyers from "./pages/ForLawyers";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Disclaimer from "./pages/Disclaimer";
import FAQ from "./pages/FAQ";

// Smart root redirect: logged-in users go to /home, /admin, or /lawyer-dashboard
function RootRedirect() {
  try {
    const token = localStorage.getItem('token');
    const user  = JSON.parse(localStorage.getItem('user') || '{}');
    if (token && user?.role) {
      if (user.role === 'admin')  return <Navigate to="/admin"             replace />;
      if (user.role === 'lawyer') return <Navigate to="/lawyer-dashboard"  replace />;
      return <Navigate to="/home" replace />;
    }
  } catch (_) {}
  return <Navigate to="/register" replace />;
}

const AppContent = () => {
  const location = useLocation();
  
  // Cleaned up path checking using regex or startsWith to prevent sub-route leaks
  const isBookingRoute  = location.pathname.includes('/book-appointment');
  const isAdminRoute    = location.pathname.startsWith('/admin');
  const isProfileRoute  = location.pathname.startsWith('/profile');
  const isLawyerDashboard = location.pathname.startsWith('/lawyer-dashboard');
  
  // If it's a full-screen application layout view, hide standard site chrome
  const isDashboardLayout = isBookingRoute || isAdminRoute || isProfileRoute || isLawyerDashboard;

  return (
    <>
      {!isDashboardLayout && <Navbar />}

      <main className={isDashboardLayout ? '' : 'container my-5'}>
        <Routes>
          {/* Default: smart redirect based on auth state */}
          <Route path="/"                               element={<RootRedirect />} />
          {/* Main Marketplace Routes */}
          <Route path="/home"                            element={<Home />} />
          <Route path="/search"                         element={<SearchPage />} />
          <Route path="/lawyer/:id"                     element={<LawyerProfile />} />
          <Route path="/lawyer/:id/book-appointment"    element={<BookAppointment />} />
          <Route path="/login"                          element={<Login />} />
          <Route path="/register"                       element={<Register />} />
          <Route path="/about"                          element={<About />} />
          <Route path="/articles"                       element={<LawArticles />} />

          {/* User & Admin Areas - Appended with /* to allow internal sub-routing safely */}
          <Route path="/profile/*"                      element={<UserProfile />} />
          <Route path="/admin/*"                        element={<AdminDashboard />} />
          <Route path="/lawyer-dashboard"               element={<LawyerDashboard />} />

          {/* Informational Footer Links */}
          <Route path="/clients"                        element={<ForClients />} />
          <Route path="/lawyers"                        element={<ForLawyers />} />
          <Route path="/contact"                        element={<Contact />} />
          <Route path="/privacy"                        element={<Privacy />} />
          <Route path="/terms"                          element={<Terms />} />
          <Route path="/disclaimer"                     element={<Disclaimer />} />
          <Route path="/faq"                            element={<FAQ />} />
        </Routes>
      </main>

      {!isDashboardLayout && <Footer />}
    </>
  );
};

const App = () => (
  <Router>
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </Router>
);

export default App;