// src/components/Layout.jsx

import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  useMediaQuery,
  Divider,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutline';
import AssessmentIcon from '@mui/icons-material/AssessmentOutlined';
import NotificationsIcon from '@mui/icons-material/NotificationsOutlined';
import WatchIcon from '@mui/icons-material/WatchOutlined';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import { useAuth } from '../context/AuthContext.jsx';

const ANCHO_DRAWER = 250;

const ITEMS_MENU_ADMIN = [
  { texto: 'Dashboard', ruta: '/dashboard', icono: <DashboardIcon /> },
  { texto: 'Usuarios', ruta: '/usuarios', icono: <PeopleIcon /> },
  { texto: 'Reportes', ruta: '/reportes', icono: <AssessmentIcon /> },
  { texto: 'Notificaciones', ruta: '/notificaciones', icono: <NotificationsIcon /> },
  { texto: 'Simulador Wearables', ruta: '/dispositivos', icono: <WatchIcon /> },
];

const ITEMS_MENU_USER = [
  { texto: 'Mi Perfil', ruta: '/perfil', icono: <PeopleIcon /> },
  { texto: 'Mis Reportes', ruta: '/mis-reportes', icono: <AssessmentIcon /> },
  { texto: 'Notificaciones', ruta: '/notificaciones', icono: <NotificationsIcon /> },
];

export default function Layout() {
  const theme = useTheme();
  const esMovil = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [anchorMenu, setAnchorMenu] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, logout, esAdmin } = useAuth();

  
  if (!esAdmin) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        bgcolor: '#f5f5f5',
        p: 3,
      }}>
        <Typography variant="h2" sx={{ fontSize: 60, mb: 2 }}>🚫</Typography>
        <Typography variant="h4" sx={{ mb: 2, color: '#d32f2f' }}>
          Acceso Denegado
        </Typography>
        <Typography variant="body1" sx={{ mb: 3, color: '#666', textAlign: 'center' }}>
          Esta sección es solo para administradores.
          <br />
          Tu rol actual es: <strong>{usuario?.rol || 'usuario'}</strong>
        </Typography>
        <IconButton 
          onClick={logout}
          sx={{ 
            bgcolor: '#d32f2f', 
            color: 'white',
            p: 2,
            '&:hover': { bgcolor: '#b71c1c' }
          }}
        >
          <LogoutIcon /> Cerrar Sesión
        </IconButton>
      </Box>
    );
  }

  const itemsMenu = esAdmin ? ITEMS_MENU_ADMIN : ITEMS_MENU_USER;

  const contenidoDrawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{ px: 3, py: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 700,
            }}
          >
            AI
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight={700} lineHeight={1.1}>
              Asistencia
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {esAdmin ? 'Panel Admin' : 'Usuario'}
            </Typography>
          </Box>
        </Box>
      </Toolbar>

      <Divider />

      <List sx={{ px: 1.5, py: 2, flex: 1 }}>
        {itemsMenu.map((item) => {
          const activo = location.pathname === item.ruta;
          return (
            <ListItemButton
              key={item.ruta}
              selected={activo}
              onClick={() => {
                navigate(item.ruta);
                if (esMovil) setDrawerAbierto(false);
              }}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: '#fff',
                  '&:hover': { bgcolor: 'primary.dark' },
                  '& .MuiListItemIcon-root': { color: '#fff' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>{item.icono}</ListItemIcon>
              <ListItemText primary={item.texto} primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }} />
            </ListItemButton>
          );
        })}
      </List>

      <Divider />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Universidad Tecnológica del Valle de Toluca
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Rol: {usuario?.rol?.toUpperCase() || 'Usuario'}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${ANCHO_DRAWER}px)` },
          ml: { md: `${ANCHO_DRAWER}px` },
          borderBottom: '1px solid #E5E9F0',
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {esMovil && (
              <IconButton onClick={() => setDrawerAbierto(true)}>
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h6" fontWeight={700}>
              {itemsMenu.find((i) => i.ruta === location.pathname)?.texto || 'Panel'}
            </Typography>
          </Box>

          <Box>
            <IconButton onClick={(e) => setAnchorMenu(e.currentTarget)}>
              <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36, fontSize: 14 }}>
                {usuario?.nombre?.charAt(0).toUpperCase() || 'U'}
              </Avatar>
            </IconButton>
            <Menu anchorEl={anchorMenu} open={!!anchorMenu} onClose={() => setAnchorMenu(null)}>
              <MenuItem disabled>{usuario?.nombre}</MenuItem>
              <MenuItem disabled sx={{ fontSize: 12, opacity: 0.7 }}>
                {usuario?.rol?.toUpperCase()}
              </MenuItem>
              <Divider />
              <MenuItem onClick={logout}>
                <LogoutIcon fontSize="small" sx={{ mr: 1 }} /> Cerrar sesión
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: ANCHO_DRAWER }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={esMovil ? 'temporary' : 'permanent'}
          open={esMovil ? drawerAbierto : true}
          onClose={() => setDrawerAbierto(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: ANCHO_DRAWER,
              boxSizing: 'border-box',
              border: 'none',
              boxShadow: esMovil ? '2px 0 12px rgba(0,0,0,0.1)' : 'none',
            },
          }}
        >
          {contenidoDrawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, width: { md: `calc(100% - ${ANCHO_DRAWER}px)` } }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}