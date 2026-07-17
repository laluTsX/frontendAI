// src/pages/Devices.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Paper, Typography, Button, TextField, MenuItem, Grid, Chip, IconButton,
  CircularProgress, Card, CardContent, Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import LoginIcon from '@mui/icons-material/LoginOutlined';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import toast from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import { dispositivoService, usuarioService, asistenciaService } from '../services/api';

const CENTRO_DEFECTO = [19.2925, -99.6558];

export default function Devices() {
  const [dispositivos, setDispositivos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [usuarioNuevo, setUsuarioNuevo] = useState('');
  const [arrastrando, setArrastrando] = useState(false);

  const cargarDatos = useCallback(async () => {
    try {
      const [dispRes, usuariosRes] = await Promise.all([
        dispositivoService.listar(),
        usuarioService.listar(),
      ]);
      setDispositivos(dispRes.data.dispositivos);
      setUsuarios(usuariosRes.data.usuarios);
    } catch (error) {
      toast.error(error.mensaje || 'Error al cargar dispositivos.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const crearDispositivo = async () => {
    if (!nombreNuevo) {
      toast.error('Ponle un nombre al dispositivo.');
      return;
    }
    try {
      await dispositivoService.crear({
        nombre: nombreNuevo,
        usuario_id: usuarioNuevo || null,
        lat: CENTRO_DEFECTO[0] + (Math.random() - 0.5) * 0.02,
        lng: CENTRO_DEFECTO[1] + (Math.random() - 0.5) * 0.02,
      });
      toast.success('Dispositivo virtual creado.');
      setNombreNuevo('');
      setUsuarioNuevo('');
      cargarDatos();
    } catch (error) {
      toast.error(error.mensaje || 'Error al crear el dispositivo.');
    }
  };

  const moverDispositivo = async (id, lat, lng) => {
    try {
      const dispositivo = dispositivos.find(d => d.id === id);
      if (!dispositivo) {
        toast.error('Dispositivo no encontrado');
        return;
      }
      
      if (!dispositivo.usuario_id) {
        toast.error('Este dispositivo no tiene usuario asignado. Asigna uno primero.');
        return;
      }
      
      await dispositivoService.actualizarUbicacion(id, lat, lng);
      toast.success('Ubicacion actualizada');
      cargarDatos();
    } catch (error) {
      toast.error(error.response?.data?.mensaje || 'No se pudo actualizar la ubicacion.');
    }
  };

  const alternarEstado = async (dispositivo) => {
    try {
      await dispositivoService.actualizarEstado(dispositivo.id, dispositivo.estado === 'activo' ? 'inactivo' : 'activo');
      toast.success(`Dispositivo ${dispositivo.estado === 'activo' ? 'desactivado' : 'activado'}`);
      cargarDatos();
    } catch (error) {
      toast.error('No se pudo actualizar el estado.');
    }
  };

  const eliminarDispositivo = async (id) => {
    if (!window.confirm('Eliminar este dispositivo simulado?')) return;
    try {
      await dispositivoService.eliminar(id);
      toast.success('Dispositivo eliminado.');
      cargarDatos();
    } catch (error) {
      toast.error('No se pudo eliminar el dispositivo.');
    }
  };

  const registrarAsistenciaDesdeWeb = async (dispositivo, tipo) => {
    if (!dispositivo.usuario_id) {
      toast.error('Este dispositivo no tiene un usuario asignado.');
      return;
    }
    try {
      await asistenciaService.registrar({
        usuario_id: dispositivo.usuario_id,
        dispositivo_id: dispositivo.id,
        tipo,
        lat: dispositivo.lat,
        lng: dispositivo.lng,
        movimiento_detectado: 1,
      });
      toast.success(`${tipo === 'entrada' ? 'Entrada' : 'Salida'} registrada.`);
    } catch (error) {
      toast.error(error.mensaje || 'Error al registrar asistencia.');
    }
  };

  if (cargando) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 0.5 }}>Simulador de Wearables</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        Agrega dispositivos virtuales, arrastra su marcador en el mapa para simular su ubicacion,
        y registra asistencia directamente desde aqui.
      </Typography>

      <Paper sx={{ p: 2.5, borderRadius: 3, mb: 2.5 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth label="Nombre del dispositivo" value={nombreNuevo}
              onChange={(e) => setNombreNuevo(e.target.value)} placeholder="Wearable-003"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select fullWidth label="Asignar a usuario" value={usuarioNuevo}
              onChange={(e) => setUsuarioNuevo(e.target.value)}
            >
              <MenuItem value="">Sin asignar</MenuItem>
              {usuarios.map((u) => <MenuItem key={u.id} value={u.id}>{u.nombre}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button fullWidth variant="contained" startIcon={<AddIcon />} onClick={crearDispositivo} sx={{ height: 56 }}>
              Agregar Dispositivo
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2, borderRadius: 3, height: 480 }}>
            <MapContainer center={CENTRO_DEFECTO} zoom={13} style={{ width: '100%', height: '100%', borderRadius: 8 }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              {dispositivos.filter((d) => d.lat && d.lng).map((dispositivo) => (
                <Marker
                  key={dispositivo.id}
                  position={[dispositivo.lat, dispositivo.lng]}
                  draggable
                  eventHandlers={{
                    dragend: (e) => {
                      const { lat, lng } = e.target.getLatLng();
                      moverDispositivo(dispositivo.id, lat, lng);
                    },
                  }}
                >
                  <Popup>
                    <strong>{dispositivo.nombre}</strong><br />
                    {dispositivo.usuario_nombre || 'Sin asignar'}<br />
                    {dispositivo.estado === 'activo' ? 'Activo' : 'Inactivo'}<br />
                    <small>Arrastra el marcador para simular movimiento.</small>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Stack spacing={2} sx={{ maxHeight: 480, overflowY: 'auto', pr: 0.5 }}>
            {dispositivos.map((dispositivo) => (
              <Card key={dispositivo.id} sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Box>
                      <Typography fontWeight={700}>{dispositivo.nombre}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {dispositivo.usuario_nombre || ' Sin usuario asignado'}
                      </Typography>
                      {!dispositivo.usuario_id && (
                        <Chip label="Sin usuario" size="small" color="warning" sx={{ mt: 0.5 }} />
                      )}
                    </Box>
                    <Chip
                      size="small"
                      label={dispositivo.estado}
                      color={dispositivo.estado === 'activo' ? 'success' : 'default'}
                    />
                  </Box>

                  <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                    <IconButton 
                      size="small" 
                      color="success" 
                      onClick={() => registrarAsistenciaDesdeWeb(dispositivo, 'entrada')} 
                      title="Registrar entrada"
                      disabled={!dispositivo.usuario_id}
                    >
                      <LoginIcon fontSize="small" />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      color="error" 
                      onClick={() => registrarAsistenciaDesdeWeb(dispositivo, 'salida')} 
                      title="Registrar salida"
                      disabled={!dispositivo.usuario_id}
                    >
                      <LogoutIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => alternarEstado(dispositivo)} title="Activar/desactivar">
                      <PowerSettingsNewIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => eliminarDispositivo(dispositivo.id)} title="Eliminar">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </CardContent>
              </Card>
            ))}
            {dispositivos.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                No hay dispositivos simulados. Agrega uno arriba.
              </Typography>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}