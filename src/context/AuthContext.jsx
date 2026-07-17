// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import { authService, usuarioService } from '../services/api'; 
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('usuario');
    return guardado ? JSON.parse(guardado) : null;
  });
  const [cargando, setCargando] = useState(false);

  const login = useCallback(async (email, password) => {
    setCargando(true);
    try {
      const { data } = await authService.login(email, password);
      
      // Verificar rol ANTES de guardar y mostrar mensaje
      if (data.usuario.rol !== 'admin') {
        toast.error('Acceso denegado. Solo administradores pueden ingresar.');
        return false;
      }
      
      try {
        await usuarioService.actualizarEstado(data.usuario.id, { activo: 1 });
      } catch (error) {
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
      setUsuario(data.usuario);
      
      toast.success(`Bienvenido, ${data.usuario.nombre}`);
      return true;
    } catch (error) {
      toast.error(error.mensaje || 'Credenciales incorrectas.');
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const logout = useCallback(async () => {
    const usuarioId = usuario?.id;
    
    if (usuarioId) {
      try {
        await usuarioService.actualizarEstado(usuarioId, { activo: 0 });
      } catch (error) {
      }
    }
    
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }, [usuario]);

  const value = {
    usuario,
    cargando,
    login,
    logout,
    estaAutenticado: !!usuario,
    esAdmin: usuario?.rol === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return contexto;
}