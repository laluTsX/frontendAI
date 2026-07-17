// src/components/Users/UserFormModal.jsx
import React, { useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
  MenuItem, Grid, Typography, 
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';

const ROLES = [
  { value: 'estudiante', label: 'Estudiante' },
  { value: 'usuario', label: 'Usuario / Empleado' },
  { value: 'admin', label: 'Administrador' },
];

export default function UserFormModal({ abierto, onCerrar, onGuardar, usuarioEditar }) {
  const esEdicion = !!usuarioEditar;

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { nombre: '', email: '', password: '', rol: 'estudiante' },
  });

  useEffect(() => {
    if (usuarioEditar) {
      reset({
        nombre: usuarioEditar.nombre,
        email: usuarioEditar.email,
        password: '',
        rol: usuarioEditar.rol,
      });
    } else {
      reset({ nombre: '', email: '', password: '', rol: 'estudiante' });
    }
  }, [usuarioEditar, reset, abierto]);

  const onSubmit = (datos) => {
    onGuardar(datos, esEdicion ? usuarioEditar.id : null);
  };

  return (
    <Dialog open={abierto} onClose={onCerrar} fullWidth maxWidth="sm">
      <DialogTitle>{esEdicion ? 'Editar Usuario' : 'Nuevo Usuario'}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <Controller
                name="nombre"
                control={control}
                rules={{ required: 'El nombre es obligatorio' }}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Nombre completo" error={!!errors.nombre} helperText={errors.nombre?.message} />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="email"
                control={control}
                rules={{ required: 'El email es obligatorio' }}
                render={({ field }) => (
                  <TextField {...field} fullWidth type="email" label="Correo electrónico" error={!!errors.email} helperText={errors.email?.message} />
                )}
              />
            </Grid>

            {!esEdicion && (
              <>
                
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    ℹ El usuario se creará en estado <strong>Inactivo</strong>. 
                    Se activará automáticamente cuando inicie sesión por primera vez.
                  </Typography>
                </Grid>

                
                <Grid item xs={12}>
                  <Controller
                    name="password"
                    control={control}
                    rules={{ required: 'La contraseña es obligatoria', minLength: { value: 6, message: 'Mínimo 6 caracteres' } }}
                    render={({ field }) => (
                      <TextField {...field} fullWidth type="password" label="Contraseña" error={!!errors.password} helperText={errors.password?.message} />
                    )}
                  />
                </Grid>
              </>
            )}

            <Grid item xs={12}>
              <Controller
                name="rol"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select fullWidth label="Rol">
                    {ROLES.map((r) => (
                      <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onCerrar}>Cancelar</Button>
          <Button type="submit" variant="contained">{esEdicion ? 'Guardar Cambios' : 'Crear Usuario'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}