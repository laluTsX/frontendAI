// src/components/Dashboard/ActiveUsersList.jsx
import React, { useState } from 'react';
import { Paper, Typography, List, ListItem, ListItemAvatar, Avatar, ListItemText, Chip, Box, Button } from '@mui/material';

const formatearHoraMexico = (fechaStr) => {
  if (!fechaStr) return 'Sin hora';
  
  try {
    const fecha = new Date(fechaStr.replace(' ', 'T'));
    
    if (isNaN(fecha.getTime())) {
      return 'Hora inválida';
    }
    
    return fecha.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (error) {
    return 'Error';
  }
};

export default function ActiveUsersList({ registros = [] }) {
  const [mostrarTodos, setMostrarTodos] = useState(false);
  
  const registrosOrdenados = [...registros]
    .filter(r => r && r.id)
    .sort((a, b) => {
      return b.id - a.id;
    });
  
  const registrosMostrados = mostrarTodos ? registrosOrdenados : registrosOrdenados.slice(0, 8);
  
  return (
    <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6">
          Actividad de Hoy ({registros.length})
        </Typography>
        {registros.length > 8 && (
          <Button 
            size="small" 
            onClick={() => setMostrarTodos(!mostrarTodos)}
            sx={{ textTransform: 'none' }}
          >
            {mostrarTodos ? 'Ver menos' : `Ver todos (${registros.length})`}
          </Button>
        )}
      </Box>
      
      {registros.length === 0 ? (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No hay registros de asistencia todavia.
          </Typography>
        </Box>
      ) : (
        <List dense sx={{ maxHeight: 400, overflowY: 'auto' }}>
          {registrosMostrados.map((registro) => {
            return (
              <ListItem key={registro.id} disableGutters>
                <ListItemAvatar>
                  <Avatar sx={{ 
                    bgcolor: registro.tipo === 'entrada' ? 'success.main' : 'error.main', 
                    width: 34, 
                    height: 34, 
                    fontSize: 13 
                  }}>
                    {registro.usuario_nombre?.charAt(0) || registro.usuario_id || '?'}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={registro.usuario_nombre || `Usuario ${registro.usuario_id}`}
                  secondary={formatearHoraMexico(registro.fecha)}
                  primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
                  secondaryTypographyProps={{ fontSize: 12 }}
                />
                <Chip
                  label={registro.tipo === 'entrada' ? 'Entrada' : 'Salida'}
                  size="small"
                  color={registro.tipo === 'entrada' ? 'success' : 'error'}
                  variant="outlined"
                />
              </ListItem>
            );
          })}
        </List>
      )}
    </Paper>
  );
}