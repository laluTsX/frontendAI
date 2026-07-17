// src/components/Dashboard/LiveMap.jsx
// Mapa en tiempo real de ubicaciones de dispositivos/usuarios activos (Leaflet).

import React from 'react';
import { Paper, Typography, Box } from '@mui/material';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CENTRO_DEFECTO = [19.2925, -99.6558]; 

export default function LiveMap({ dispositivos = [] }) {
  const conUbicacion = dispositivos.filter((d) => d.lat && d.lng);
  const centro = conUbicacion.length > 0 ? [conUbicacion[0].lat, conUbicacion[0].lng] : CENTRO_DEFECTO;

  return (
    <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Ubicaciones en Tiempo Real</Typography>
      <Box sx={{ width: '100%', height: 320, borderRadius: 2, overflow: 'hidden' }}>
        <MapContainer center={centro} zoom={13} style={{ width: '100%', height: '100%' }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          {conUbicacion.map((dispositivo) => (
            <Marker key={dispositivo.id} position={[dispositivo.lat, dispositivo.lng]}>
              <Popup>
                <strong>{dispositivo.nombre}</strong>
                <br />
                {dispositivo.usuario_nombre || 'Sin asignar'}
                <br />
                Estado: {dispositivo.estado}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Box>
    </Paper>
  );
}
