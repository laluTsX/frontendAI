// src/services/api.js
import axios from 'axios';
import io from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  perfil: () => api.get('/auth/perfil'),
};

export const asistenciaService = {
  registrar: (data) => api.post('/asistencias/registrar', data),
  historial: (usuarioId, params) => api.get(`/asistencias/${usuarioId}/historial`, { params }),
  historialHoy: (usuarioId) => api.get(`/asistencias/${usuarioId}/hoy`),
  ultimoRegistro: (usuarioId) => api.get(`/asistencias/${usuarioId}/ultimo`),
  todosHoy: () => api.get('/asistencias/hoy'),
  estadisticas: () => api.get('/asistencias/estadisticas'),
  reporte: (desde, hasta) => api.get('/asistencias/reporte', { params: { desde, hasta } }),
};

export const dispositivoService = {
  listar: () => api.get('/dispositivos'),
  crear: (data) => api.post('/dispositivos', data),
  actualizar: (id, data) => api.put(`/dispositivos/${id}`, data),
  actualizarUbicacion: (id, lat, lng) => api.patch(`/dispositivos/${id}/ubicacion`, { lat, lng }),
  actualizarEstado: (id, estado) => api.patch(`/dispositivos/${id}/estado`, { estado }),
  eliminar: (id) => api.delete(`/dispositivos/${id}`),
  asignar: (id, usuarioId) => api.put(`/dispositivos/${id}/asignar`, { usuarioId }),
};

export const notificacionService = {
  enviar: (data) => api.post('/notificaciones/enviar', data), 
  todas: () => api.get('/notificaciones'),
  porUsuario: (usuarioId) => api.get(`/notificaciones/usuario/${usuarioId}`), 
  marcarLeida: (id) => api.patch(`/notificaciones/${id}/leida`), 
  eliminar: (id) => api.delete(`/notificaciones/${id}`),
};

export const usuarioService = {
  listar: (params) => api.get('/usuarios', { params }),
  crear: (data) => api.post('/usuarios', data),
  actualizar: (id, data) => api.put(`/usuarios/${id}`, data),
  actualizarEstado: (id, data) => api.patch(`/usuarios/${id}/estado`, data),
  eliminar: (id) => api.delete(`/usuarios/${id}`),
};

export const ubicacionService = {
  guardar: (data) => api.post('/ubicaciones/guardar', data),
  tiempoReal: (data) => api.post('/ubicaciones/tiempo-real', data),
  todos: () => api.get('/ubicaciones/todos'),
  ultima: (usuarioId) => api.get(`/ubicaciones/ultima/${usuarioId}`),
};

let socketInstance = null;

export const getSocket = () => {
  if (!socketInstance) {
    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
    
    socketInstance = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on('connect', () => {
    });

    socketInstance.on('connect_error', (error) => {
    });

    socketInstance.on('disconnect', () => {
    });

    socketInstance.on('reconnect', () => {
    });
  }
  return socketInstance;
};

export default api;