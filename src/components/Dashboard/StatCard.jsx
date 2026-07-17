// src/components/Dashboard/StatCard.jsx
import React from 'react';
import { Paper, Box, Typography } from '@mui/material';

export default function StatCard({ titulo, valor, icono, color = 'primary.main' }) {
  return (
    <Paper sx={{ p: 2.5, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2, height: '100%' }}>
      <Box
        sx={{
          width: 48, height: 48, borderRadius: 2.5, bgcolor: color,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0,
        }}
      >
        {icono}
      </Box>
      <Box>
        <Typography variant="h5" fontWeight={700} lineHeight={1.2}>{valor}</Typography>
        <Typography variant="body2" color="text.secondary">{titulo}</Typography>
      </Box>
    </Paper>
  );
}
