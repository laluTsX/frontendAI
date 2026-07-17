// src/pages/Users.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Paper, Typography, Button, TextField, MenuItem, Table, TableHead, TableRow,
  TableCell, TableBody, TablePagination, Chip, IconButton, InputAdornment, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';
import toast from 'react-hot-toast';

import UserFormModal from '../components/Users/UserFormModal.jsx';
import { usuarioService } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';

export default function Users() {
  const { esAdmin, usuario: usuarioActual } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('');
  const [pagina, setPagina] = useState(0);
  const [filasPorPagina, setFilasPorPagina] = useState(5);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);

  const cargarUsuarios = useCallback(async () => {
    setCargando(true);
    try {
      const { data } = await usuarioService.listar({ busqueda, rol: filtroRol });
      setUsuarios(data.usuarios);
    } catch (error) {
      toast.error(error.mensaje || 'Error al cargar usuarios.');
    } finally {
      setCargando(false);
    }
  }, [busqueda, filtroRol]);

  useEffect(() => {
    const timeout = setTimeout(cargarUsuarios, 300);
    return () => clearTimeout(timeout);
  }, [cargarUsuarios]);

  const abrirCrear = () => {
    setUsuarioEditar(null);
    setModalAbierto(true);
  };

  const abrirEditar = (usuario) => {
    setUsuarioEditar(usuario);
    setModalAbierto(true);
  };

  const guardarUsuario = async (datos, id) => {
    try {
      if (id) {
        await usuarioService.actualizar(id, datos);
        toast.success('Usuario actualizado correctamente.');
      } else {
        await usuarioService.crear(datos);
        toast.success('Usuario creado correctamente.');
      }
      setModalAbierto(false);
      cargarUsuarios();
    } catch (error) {
      toast.error(error.mensaje || 'Error al guardar el usuario.');
    }
  };

  const eliminarUsuario = async (id) => {
    if (!window.confirm('Seguro que deseas eliminar este usuario? Esta accion no se puede deshacer.')) return;
    try {
      await usuarioService.eliminar(id);
      toast.success('Usuario eliminado.');
      cargarUsuarios();
    } catch (error) {
      toast.error(error.mensaje || 'Error al eliminar el usuario.');
    }
  };

  const usuariosPaginados = usuarios.slice(pagina * filasPorPagina, pagina * filasPorPagina + filasPorPagina);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h5">Gestion de Usuarios</Typography>
        {esAdmin && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
            Nuevo Usuario
          </Button>
        )}
      </Box>

      <Paper sx={{ p: 2.5, borderRadius: 3, mb: 2.5 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Buscar por nombre o email..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            sx={{ flex: 1, minWidth: 220 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          />
          <TextField select label="Rol" value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)} sx={{ minWidth: 160 }}>
            <MenuItem value="">Todos los roles</MenuItem>
            <MenuItem value="admin">Administrador</MenuItem>
            <MenuItem value="usuario">Usuario</MenuItem>
            <MenuItem value="estudiante">Estudiante</MenuItem>
          </TextField>
        </Box>
      </Paper>

      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        {cargando ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
        ) : (
          <>
            <Box sx={{ overflowX: 'auto' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Nombre</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Rol</TableCell>
                    <TableCell>Estado</TableCell>
                    {esAdmin && <TableCell align="right">Acciones</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {usuariosPaginados.map((usuario) => {
                    const esAdminUsuario = usuario.rol === 'admin';
                    const esUsuarioActual = usuarioActual?.id === usuario.id;
                    
                    return (
                      <TableRow key={usuario.id} hover>
                        <TableCell>{usuario.nombre}</TableCell>
                        <TableCell>{usuario.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={usuario.rol}
                            size="small"
                            color={esAdminUsuario ? 'primary' : 'default'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                              label={usuario.activo ? 'Activo' : 'Inactivo'}
                              size="small"
                              color={usuario.activo ? 'success' : 'error'}
                            />
                            {esAdminUsuario && (
                              <Typography variant="caption" color="text.secondary">
                                (sistema)
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        {esAdmin && (
                          <TableCell align="right">
                            <IconButton 
                              size="small" 
                              onClick={() => abrirEditar(usuario)}
                              disabled={esAdminUsuario && esUsuarioActual}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton 
                              size="small" 
                              color="error" 
                              onClick={() => eliminarUsuario(usuario.id)}
                              disabled={esAdminUsuario}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                  {usuariosPaginados.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                        No se encontraron usuarios.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
            <TablePagination
              component="div"
              count={usuarios.length}
              page={pagina}
              onPageChange={(_, nuevaPagina) => setPagina(nuevaPagina)}
              rowsPerPage={filasPorPagina}
              onRowsPerPageChange={(e) => { setFilasPorPagina(parseInt(e.target.value, 10)); setPagina(0); }}
              labelRowsPerPage="Filas por pagina"
            />
          </>
        )}
      </Paper>

      <UserFormModal
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        onGuardar={guardarUsuario}
        usuarioEditar={usuarioEditar}
      />
    </Box>
  );
}