// src/components/Dashboard/UserHoursChart.jsx
import React from 'react';
import { Paper, Typography, Box } from '@mui/material';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function UserHoursChart({ datos }) {
  const datosFormateados = (datos || []).map((d) => ({
    nombre: d.nombre?.split(' ')[0] || 'N/A',
    registros: d.total_registros,
  }));

  return (
    <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Registros por Usuario (7 días)</Typography>
      <Box sx={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={datosFormateados}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
            <XAxis dataKey="nombre" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="registros" fill="#2ECC71" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
