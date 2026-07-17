// src/pages/Notifications.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Paper, Typography, TextField, Button, MenuItem, Grid, List, ListItem,
  ListItemText, Chip, CircularProgress, Divider,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import toast from 'react-hot-toast';
import { notificacionService, usuarioService } from '../services/api';

export default function Notifications() {
  const [usuarios, setUsuarios] = useState([]);
  const [notificaciones, setNotificaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const [destinatario, setDestinatario] = useState('todos');
  const [titulo, setTitulo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [programadaPara, setProgramadaPara] = useState('');

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [usuariosRes, notifsRes] = await Promise.all([
        usuarioService.listar(),
        notificacionService.todas(),
      ]);
      setUsuarios(usuariosRes.data.usuarios);
      setNotificaciones(notifsRes.data.notificaciones);
    } catch (error) {
      toast.error(error.mensaje || 'Error al cargar notificaciones.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const enviarNotificacion = async (e) => {
    e.preventDefault();
    if (!titulo || !mensaje) {
      toast.error('Título y mensaje son obligatorios.');
      return;
    }

    setEnviando(true);
    try {
      await notificacionService.enviar({
        usuario_id: destinatario === 'todos' ? null : destinatario,
        titulo,
        mensaje,
        programada_para: programadaPara || null,
      });
      toast.success('Notificación enviada correctamente.');
      setTitulo('');
      setMensaje('');
      setProgramadaPara('');
      cargarDatos();
    } catch (error) {
      toast.error(error.mensaje || 'Error al enviar la notificación.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2.5 }}>Notificaciones</Typography>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Enviar Notificación</Typography>
            <Box component="form" onSubmit={enviarNotificacion}>
              <TextField
                select fullWidth label="Destinatario" value={destinatario}
                onChange={(e) => setDestinatario(e.target.value)} sx={{ mb: 2 }}
              >
                <MenuItem value="todos">Todos los usuarios</MenuItem>
                {usuarios.map((u) => (
                  <MenuItem key={u.id} value={u.id}>{u.nombre}</MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth label="Título" value={titulo}
                onChange={(e) => setTitulo(e.target.value)} sx={{ mb: 2 }}
              />

              <TextField
                fullWidth multiline rows={3} label="Mensaje" value={mensaje}
                onChange={(e) => setMensaje(e.target.value)} sx={{ mb: 2 }}
              />

              <TextField
                fullWidth type="datetime-local" label="Programar envío (opcional)"
                value={programadaPara} onChange={(e) => setProgramadaPara(e.target.value)}
                InputLabelProps={{ shrink: true }} sx={{ mb: 2 }}
              />

              <Button fullWidth type="submit" variant="contained" startIcon={<SendIcon />} disabled={enviando}>
                {enviando ? 'Enviando...' : 'Enviar Notificación'}
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Historial de Envíos</Typography>
            {cargando ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
            ) : (
              <List sx={{ maxHeight: 420, overflowY: 'auto' }}>
                {notificaciones.map((n, i) => (
                  <React.Fragment key={n.id}>
                    <ListItem alignItems="flex-start" disableGutters>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                            <Typography component="span" fontWeight={700} fontSize={14}>
                              {n.titulo}
                            </Typography>
                            <Chip
                              size="small"
                              label={n.usuario_nombre || 'Todos'}
                              color={n.usuario_nombre ? 'default' : 'primary'}
                              variant="outlined"
                            />
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" color="text.secondary" component="span" sx={{ mt: 0.5, display: 'block' }}>
                              {n.mensaje}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" component="span">
                              {new Date(n.creado_en).toLocaleString('es-MX')}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                    {i < notificaciones.length - 1 && <Divider component="li" />}
                  </React.Fragment>
                ))}
                {notificaciones.length === 0 && (
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                    No se han enviado notificaciones aún.
                  </Typography>
                )}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}