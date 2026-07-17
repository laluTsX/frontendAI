// src/components/Dashboard/WeeklyChart.jsx
import React, { useMemo } from 'react';
import { Paper, Typography, Box } from '@mui/material';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const DIAS_SEMANA = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];

export default function WeeklyChart({ datos }) {
  // Obtener los últimos 7 días
  const datosCompletos = useMemo(() => {
    const hoy = new Date();
    const ultimos7Dias = [];
    
    // Crear array de los últimos 7 días
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date(hoy);
      fecha.setDate(hoy.getDate() - i);
      const fechaStr = fecha.toISOString().split('T')[0];
      const diaSemana = fecha.toLocaleDateString('es-MX', { 
        weekday: 'short',
        timeZone: 'America/Mexico_City'
      });
      
      ultimos7Dias.push({
        fecha: fechaStr,
        dia: diaSemana,
        registros: 0
      });
    }

    (datos || []).forEach((d) => {
      const fechaRegistro = new Date(d.dia);
      const fechaStr = fechaRegistro.toISOString().split('T')[0];
      const index = ultimos7Dias.findIndex(item => item.fecha === fechaStr);
      if (index !== -1) {
        ultimos7Dias[index].registros = d.total;
      }
    });

    return ultimos7Dias;
  }, [datos]);

  return (
    <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Asistencia Semanal</Typography>
      <Box sx={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <AreaChart data={datosCompletos}>
            <defs>
              <linearGradient id="colorRegistros" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4A90D9" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#4A90D9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
            <XAxis 
              dataKey="dia" 
              tickLine={false} 
              axisLine={false} 
              fontSize={12}
            />
            <YAxis 
              tickLine={false} 
              axisLine={false} 
              fontSize={12} 
              allowDecimals={false}
            />
            <Tooltip 
              formatter={(value) => [`${value} registros`, 'Total']}
            />
            <Area 
              type="monotone" 
              dataKey="registros" 
              stroke="#4A90D9" 
              fill="url(#colorRegistros)" 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}