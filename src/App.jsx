// src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Users from './pages/Users.jsx';
import Reports from './pages/Reports.jsx';
import Notifications from './pages/Notifications.jsx';
import Devices from './pages/Devices.jsx';

function RutaPrivada({ children }) {
  const { estaAutenticado } = useAuth();
  return estaAutenticado ? children : <Navigate to="/login" replace />;
}

function RutaAdmin({ children }) {
  const { estaAutenticado, esAdmin } = useAuth();
  
  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }
  
  if (!esAdmin) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function AccesoDenegado() {
  const { logout, usuario } = useAuth();
  
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh',
      backgroundColor: '#f5f5f5',
      padding: '20px'
    }}>
      <h1 style={{ fontSize: '60px', marginBottom: '10px' }}>X</h1>
      <h2 style={{ color: '#d32f2f', marginBottom: '10px' }}>Acceso Denegado</h2>
      <p style={{ color: '#666', marginBottom: '20px', textAlign: 'center' }}>
        No tienes permisos para acceder a esta pagina.
        <br />
        Tu rol es: <strong>{usuario?.rol || 'usuario'}</strong>
      </p>
      <button 
        onClick={logout}
        style={{
          padding: '12px 24px',
          backgroundColor: '#d32f2f',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '16px'
        }}
      >
        Cerrar Sesion
      </button>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/acceso-denegado" element={<AccesoDenegado />} />
      
      <Route
        path="/"
        element={
          <RutaPrivada>
            <RutaAdmin>
              <Layout />
            </RutaAdmin>
          </RutaPrivada>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="usuarios" element={<Users />} />
        <Route path="reportes" element={<Reports />} />
        <Route path="notificaciones" element={<Notifications />} />
        <Route path="dispositivos" element={<Devices />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}