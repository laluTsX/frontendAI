    // src/components/Dashboard/UserLocationMap.jsx
    import React from 'react';
    import { Paper, Typography, Box, Chip } from '@mui/material';
    import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
    import L from 'leaflet';
    import 'leaflet/dist/leaflet.css';

    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const createUserIcon = (nombre, color = '#4A90D9') => {
    return L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: ${color}; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 14px; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
                ${nombre?.charAt(0) || '?'}
            </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
    });
    };

    export default function UserLocationMap({ ubicaciones = [] }) {
    const CENTRO = [19.2925, -99.6558];
    
    const ubicacionesUnicas = React.useMemo(() => {
        const recientes = ubicaciones.filter(u => {
        if (!u.fecha) return false;
        const diff = (new Date() - new Date(u.fecha)) / 1000 / 60;
        return diff < 5;
        });

        const mapa = new Map();
        recientes.forEach(u => {
        const key = u.usuario_id || u.id;
        if (!mapa.has(key) || new Date(u.fecha) > new Date(mapa.get(key).fecha)) {
            mapa.set(key, u);
        }
        });
        
        return Array.from(mapa.values());
    }, [ubicaciones]);

    return (
        <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Ubicacion de Usuarios</Typography>
            <Chip 
            label={`${ubicacionesUnicas.length} activos`}
            color="success"
            size="small"
            />
        </Box>
        
        <Box sx={{ height: 400, borderRadius: 2, overflow: 'hidden' }}>
            {ubicacionesUnicas.length === 0 ? (
            <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                justifyContent: 'center',
                height: '100%',
                bgcolor: '#f5f5f5'
            }}>
                <Typography variant="body2" color="text.secondary">
                No hay usuarios con ubicacion activa
                </Typography>
            </Box>
            ) : (
            <MapContainer center={CENTRO} zoom={12} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {ubicacionesUnicas.map((ubicacion) => {
                const key = `${ubicacion.usuario_id || ubicacion.id}-${new Date(ubicacion.fecha).getTime()}`;
                
                return (
                    <div key={key}>
                    <Marker
                        position={[ubicacion.lat, ubicacion.lng]}
                        icon={createUserIcon(ubicacion.nombre || 'U')}
                    >
                        <Popup>
                        <Box sx={{ p: 1 }}>
                            <Typography variant="subtitle2" fontWeight="bold">
                            {ubicacion.nombre || 'Usuario'}
                            </Typography>
                            <Typography variant="caption" display="block">
                            {ubicacion.lat.toFixed(4)}, {ubicacion.lng.toFixed(4)}
                            </Typography>
                            <Typography variant="caption" display="block">
                            {new Date(ubicacion.fecha).toLocaleTimeString('es-MX')}
                            </Typography>
                            <Chip 
                            label={ubicacion.fuente || 'registro'}
                            size="small"
                            variant="outlined"
                            sx={{ mt: 0.5 }}
                            />
                        </Box>
                        </Popup>
                    </Marker>
                    <Circle
                        center={[ubicacion.lat, ubicacion.lng]}
                        radius={50}
                        pathOptions={{ color: '#4A90D9', fillColor: '#4A90D9', fillOpacity: 0.2 }}
                    />
                    </div>
                );
                })}
            </MapContainer>
            )}
        </Box>
        </Paper>
    );
    }