// src/pages/Dashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Grid, Box, CircularProgress, IconButton, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import PeopleIcon from '@mui/icons-material/PeopleOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircleOutline';
import CancelIcon from '@mui/icons-material/CancelOutlined';
import AssignmentIcon from '@mui/icons-material/AssignmentOutlined';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import toast from 'react-hot-toast';

import StatCard from '../components/Dashboard/StatCard.jsx';
import WeeklyChart from '../components/Dashboard/WeeklyChart.jsx';
import UserHoursChart from '../components/Dashboard/UserHoursChart.jsx';
import ActiveUsersList from '../components/Dashboard/ActiveUsersList.jsx';
import { asistenciaService, dispositivoService, getSocket } from '../services/api';

import UserLocationMap from '../components/Dashboard/UserLocationMap';
import { ubicacionService } from '../services/api';

export default function Dashboard() {
  const [estadisticas, setEstadisticas] = useState(null);
  const [registrosHoy, setRegistrosHoy] = useState([]);
  const [dispositivos, setDispositivos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [usuariosActivos, setUsuariosActivos] = useState(0);

  const cargarDatos = useCallback(async () => {
    setRefrescando(true);
    try {
      const [statsRes, hoyRes, dispositivosRes, ubicacionesRes] = await Promise.all([
        asistenciaService.estadisticas(),
        asistenciaService.todosHoy(),
        dispositivoService.listar(),
        ubicacionService.todos(),
      ]);
      
      const ahora = new Date();
      const activos = (ubicacionesRes.data.ubicaciones || []).filter(u => {
        if (!u.fecha) return false;
        const diff = (ahora - new Date(u.fecha)) / 1000 / 60;
        return diff < 5;
      });
      setUsuariosActivos(activos.length);
      
      setEstadisticas(statsRes.data.estadisticas);
      setRegistrosHoy(hoyRes.data.registros || []);
      setDispositivos(dispositivosRes.data.dispositivos || []);
      setUbicaciones(ubicacionesRes.data.ubicaciones || []);
    } catch (error) {
      toast.error(error.mensaje || 'Error al cargar el dashboard.');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();

    const socket = getSocket();
    
    socket.on('nueva-asistencia', (data) => {
      cargarDatos();
      toast.success('Nuevo registro de asistencia');
    });
    
    socket.on('dispositivo-actualizado', () => {
      cargarDatos();
    });
    
    socket.on('dispositivo-creado', () => {
      cargarDatos();
    });

    const intervalo = setInterval(() => {
      cargarDatos();
    }, 5000);

    socket.on('ubicacion-actualizada', () => cargarDatos());
    socket.on('ubicacion-tiempo-real', () => cargarDatos()); 

    return () => {
      socket.off('nueva-asistencia');
      socket.off('dispositivo-actualizado');
      socket.off('dispositivo-creado');
      socket.off('ubicacion-actualizada');
      socket.off('ubicacion-tiempo-real');
      clearInterval(intervalo);
    };
  }, [cargarDatos]);

  if (cargando) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Dashboard
        </Typography>
        <IconButton 
          onClick={cargarDatos} 
          disabled={refrescando}
          sx={{ 
            bgcolor: 'primary.main', 
            color: 'white',
            '&:hover': { bgcolor: 'primary.dark' },
            '&.Mui-disabled': { bgcolor: 'grey.400' }
          }}
        >
          <RefreshIcon />
        </IconButton>
      </Box>

      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard titulo="Total Usuarios" valor={estadisticas?.totalUsuarios ?? 0} icono={<PeopleIcon />} color="#4A90D9" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard titulo="Presentes Hoy" valor={estadisticas?.presentesHoy ?? 0} icono={<CheckCircleIcon />} color="#2ECC71" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard titulo="Ausentes Hoy" valor={estadisticas?.ausentesHoy ?? 0} icono={<CancelIcon />} color="#E74C3C" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard titulo="Registros Hoy" valor={estadisticas?.registrosHoy ?? 0} icono={<AssignmentIcon />} color="#F1C40F" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            titulo="Activos Ahora" 
            valor={usuariosActivos} 
            icono={<LocationOnIcon />} 
            color="#9B59B6" 
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid item xs={12} md={7}>
          <WeeklyChart datos={estadisticas?.asistenciaSemanal} />
        </Grid>
        <Grid item xs={12} md={5}>
          <UserHoursChart datos={estadisticas?.horasPorUsuario} />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={7}>
          <UserLocationMap ubicaciones={ubicaciones} />
        </Grid>
        <Grid item xs={12} md={5}>
          <ActiveUsersList registros={registrosHoy} />
        </Grid>
      </Grid>

    </Box>
  );
}