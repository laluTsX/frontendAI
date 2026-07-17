// src/pages/Reports.jsx
import React, { useState } from 'react';
import {
  Box, Paper, Typography, TextField, Button, Table, TableHead, TableRow,
  TableCell, TableBody, CircularProgress, Grid, Chip, TablePagination,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import toast from 'react-hot-toast';
import { asistenciaService } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function fechaHoyISO() {
  return new Date().toISOString().split('T')[0];
}

function hace7DiasISO() {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - 7);
  return fecha.toISOString().split('T')[0];
}

export default function Reports() {
  const [desde, setDesde] = useState(hace7DiasISO());
  const [hasta, setHasta] = useState(fechaHoyISO());
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [buscado, setBuscado] = useState(false);
  const [pagina, setPagina] = useState(0);
  const [filasPorPagina, setFilasPorPagina] = useState(10);

  const generarReporte = async () => {
    if (!desde || !hasta) {
      toast.error('Selecciona ambas fechas.');
      return;
    }
    
    setCargando(true);
    setBuscado(true);
    setPagina(0);
    
    try {
      const response = await asistenciaService.reporte(desde, hasta);
      const { data } = response;
      
      setRegistros(data.registros || []);
      if (data.registros.length === 0) {
        toast('No se encontraron registros en ese rango.');
      }
    } catch (error) {
      toast.error(error.response?.data?.mensaje || error.mensaje || 'Error al generar el reporte.');
    } finally {
      setCargando(false);
    }
  };

  const exportarCSV = () => {
    if (registros.length === 0) {
      toast.error('Genera un reporte antes de exportar.');
      return;
    }

    const encabezados = ['ID', 'Usuario', 'Email', 'Tipo', 'Fecha', 'Latitud', 'Longitud'];
    const filas = registros.map((r) => [
      r.id, r.usuario_nombre, r.email, r.tipo, r.fecha, r.lat ?? '', r.lng ?? '',
    ]);

    const contenidoCSV = [encabezados, ...filas]
      .map((fila) => fila.map((valor) => `"${String(valor).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([`\ufeff${contenidoCSV}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `reporte_de_asistencia_${desde}_a_${hasta}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
    toast.success('Reporte exportado como CSV.');
  };

  const exportarPDF = () => {
    if (registros.length === 0) {
      toast.error('Genera un reporte antes de exportar.');
      return;
    }

    try {
      const doc = new jsPDF('landscape', 'mm', 'a4');
      
      doc.setFontSize(18);
      doc.text('Reporte de Asistencia', 14, 22);
      
      doc.setFontSize(12);
      doc.text(`Periodo: ${desde} al ${hasta}`, 14, 32);
      doc.text(`Total de registros: ${registros.length}`, 14, 39);
      
      const tableColumn = ['Usuario', 'Tipo', 'Fecha y Hora', 'Ubicacion'];
      const tableRows = registros.map((r) => [
        r.usuario_nombre || 'N/A',
        r.tipo || 'N/A',
        new Date(r.fecha).toLocaleString('es-MX'),
        r.lat && r.lng ? `${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}` : '—'
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 45,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        alternateRowStyles: { fillColor: [240, 240, 240] },
        margin: { left: 14, right: 14 },
      });

      doc.save(`reporte_de_asistencia_${desde}_a_${hasta}.pdf`);
      toast.success('PDF generado correctamente');
    } catch (error) {
      toast.error('Error al generar PDF: ' + error.message);
    }
  };

  const registrosPaginados = registros.slice(
    pagina * filasPorPagina,
    pagina * filasPorPagina + filasPorPagina
  );

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2.5 }}>
        Reportes de Asistencia
      </Typography>

      <Paper sx={{ p: 2.5, borderRadius: 3, mb: 2.5 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4} md={3}>
            <TextField
              fullWidth label="Desde" type="date" value={desde}
              onChange={(e) => setDesde(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <TextField
              fullWidth label="Hasta" type="date" value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <Button fullWidth variant="contained" onClick={generarReporte} disabled={cargando} sx={{ height: 56 }}>
              {cargando ? 'Generando...' : 'Generar Reporte'}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {buscado && (
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2.5, pb: 0, flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              {registros.length} registro(s) encontrado(s)
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button size="small" startIcon={<DownloadIcon />} onClick={exportarCSV}>Exportar Excel/CSV</Button>
              <Button size="small" startIcon={<DownloadIcon />} onClick={exportarPDF}>Exportar PDF</Button>
            </Box>
          </Box>

          {cargando ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
          ) : (
            <>
              <Box sx={{ overflowX: 'auto', mt: 1 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Usuario</TableCell>
                      <TableCell>Tipo</TableCell>
                      <TableCell>Fecha y hora</TableCell>
                      <TableCell>Ubicacion</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {registrosPaginados.map((r) => (
                      <TableRow key={r.id} hover>
                        <TableCell>{r.usuario_nombre}</TableCell>
                        <TableCell>
                          <Chip label={r.tipo} size="small" color={r.tipo === 'entrada' ? 'success' : 'error'} />
                        </TableCell>
                        <TableCell>{new Date(r.fecha).toLocaleString('es-MX')}</TableCell>
                        <TableCell>{r.lat && r.lng ? `${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}` : '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>

              <TablePagination
                component="div"
                count={registros.length}
                page={pagina}
                onPageChange={(_, nuevaPagina) => setPagina(nuevaPagina)}
                rowsPerPage={filasPorPagina}
                onRowsPerPageChange={(e) => {
                  setFilasPorPagina(parseInt(e.target.value, 10));
                  setPagina(0);
                }}
                rowsPerPageOptions={[10, 25, 50, 100]}
                labelRowsPerPage="Filas por pagina"
              />
            </>
          )}
        </Paper>
      )}
    </Box>
  );
}