import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import SupervisorReportesPage from '@/app/(gestion)/gestion/reportes/page';
import { crearMatrizAfectacionVacia } from '@/types/reportesSenapred';

let mockSearchParamsString = '';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    delegaciones: [
      { id: '30000000-0000-4000-8000-000000000001', nombre: 'Delegación Norte' },
    ],
    cargando: false,
    resolverNombre: (id: string) => id,
  }),
}));

const mockListarEventosAtp = vi.fn();
const mockObtenerEventoAtp = vi.fn();
vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: (...args: unknown[]) => mockListarEventosAtp(...args),
  obtenerEventoAtp: (...args: unknown[]) => mockObtenerEventoAtp(...args),
}));

const mockObtenerBorrador = vi.fn();
const mockEmitirInforme = vi.fn();
vi.mock('@/services/reportesService', () => ({
  reportesService: {
    obtenerBorradorInformeAlfa: (...args: unknown[]) => mockObtenerBorrador(...args),
    emitirInformeAlfaSenapred: (...args: unknown[]) => mockEmitirInforme(...args),
  },
}));

function buildAuthValue(permisos: string[], rolCodigo = 'SUPERVISOR'): AuthContextValue {
  return {
    usuario: {
      id: '00000000-0000-4000-8000-000000000010',
      rut: '11111111-1',
      nombre: rolCodigo === 'ADMIN' ? 'Administrador' : 'Supervisor Estratégico',
      email: 'supervisor@valdivia.cl',
      rolId: '20000000-0000-4000-8000-000000000010',
      rolNombre: rolCodigo === 'ADMIN' ? 'Administrador' : 'Supervisor Estratégico',
      rolCodigo,
      delegacionId: null,
      permisos,
    },
    token: 'jwt-valid',
    estaAutenticado: true,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) => permisos.includes(cod),
    tieneAlgunPermiso: (cods) => cods.some((c) => permisos.includes(c)),
    refrescarPerfil: vi.fn(),
  };
}

function renderConAuth(permisos: string[], rolCodigo = 'SUPERVISOR') {
  return render(
    <AuthContext.Provider value={buildAuthValue(permisos, rolCodigo)}>
      <SupervisorReportesPage />
    </AuthContext.Provider>
  );
}

describe('/gestion/reportes — Informe ALFA oficial SENAPRED (H46)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsString = '';
    mockListarEventosAtp.mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'ATP-2026-01',
          nombre: 'Sistema Frontal Julio',
          nivelAlerta: 'AMARILLA',
        },
      ],
    });
    mockObtenerEventoAtp.mockResolvedValue({ exito: false });

    const matriz = crearMatrizAfectacionVacia();
    matriz.AFECTADAS = {
      adultasH: 32,
      adultasM: 43,
      nnaH: 12,
      nnaM: 16,
      total: 103,
    };

    mockObtenerBorrador.mockResolvedValue({
      exito: true,
      mensaje: 'OK',
      data: {
        eventoAtp: {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'ATP-2026-01',
          nombre: 'Sistema Frontal Julio',
          descripcion: 'Lluvias intensas',
          tipoAmenaza: 'METEOROLOGICA',
          nivelAlerta: 'AMARILLA',
          estado: 'ACTIVO',
          fechaInicio: '2026-07-07T09:00:00.000Z',
          fechaTermino: '2026-07-09T20:00:00.000Z',
        },
        filtros: {
          delegacionId: null,
          delegacionNombre: 'Todas las delegaciones comunales',
          fechaDesde: null,
          fechaHasta: null,
        },
        numeroInformeSugerido: '36 A/2026',
        correlativoSugerido: 36,
        anioInforme: 2026,
        identificacion: {
          region: 'De Los Ríos',
          provincia: 'Valdivia',
          comuna: 'Valdivia',
          fuente: 'Dirección de Gestión de Riesgos de Desastres - Municipalidad de Valdivia',
          contacto: 'Rodrigo Gutiérrez - 63288600',
        },
        ocurrencia: { fecha: '7/7/2026', hora: '5:00 AM' },
        tipoEvento: 'METEOROLOGICO',
        tipoEventoOtro: null,
        afectacionPersonas: matriz,
        danoViviendas: { danoMenor: 36, danoMayor: 4, destruida: 1 },
        decisiones: 'Despliegue equipos en terreno',
        recursosInvolucrados: 'Cuadrillas y motobombas',
        evaluacionNecesidades: '41 kits de aseo',
        observaciones: 'Alerta Amarilla lluvias intensas',
        responsable: {
          identificacion: 'Rodrigo Gutiérrez',
          fecha: '7/9/2026',
          hora: '12:43 hr',
        },
        referenciaSgrai: {
          totalIncidentes: 10,
          casosAsistenciaSocial: 5,
          casosFibeRegistrados: 4,
          casosFibePendientes: 1,
          personasTotalSgrai: 103,
          personasDesagregadasAuto: 103,
          personasSinDesgloseSexoEdad: 0,
          ninosTotalSgrai: 28,
          personasEnViviendaDanoMenor: 103,
          personasEnViviendaDanoMayorODestruida: 0,
          cuadrillasMovilizadas: 2,
          patrullasMovilizadas: 1,
          asistentesSocialesMovilizados: 1,
          operativosPrevencion: 1,
          operativosRecuperacion: 0,
        },
      },
    });
  });

  it('bloquea acceso sin permiso reportes:senapred:exportar en SUPERVISOR', () => {
    renderConAuth(['dashboard:estadisticas:leer'], 'SUPERVISOR');
    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
  });

  it('permite acceso a ADMIN aunque permisos[] esté vacío', async () => {
    renderConAuth([], 'ADMIN');
    await waitFor(() => {
      expect(mockListarEventosAtp).toHaveBeenCalled();
    });
    const botonExportar = screen.getByRole('button', { name: /Exportar Informe ALFA/i });
    expect(botonExportar).toBeInTheDocument();
    expect(botonExportar).toBeDisabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('carga borrador al llegar con eventoAtpId en URL y emite Informe ALFA con éxito', async () => {
    mockSearchParamsString = 'eventoAtpId=50000000-0000-4000-8000-000000000001';
    mockEmitirInforme.mockResolvedValueOnce({
      exito: true,
      nombreArchivo: 'informe-alfa-36-a-2026-atp-2026-01.pdf',
      auditoriaId: 'aud-999',
      numeroInforme: '36 A/2026',
      formato: 'pdf',
      mensaje: 'Informe ALFA N° 36 A/2026 (PDF) descargado exitosamente.',
    });

    renderConAuth(['reportes:senapred:exportar']);

    await waitFor(() => {
      expect(mockObtenerBorrador).toHaveBeenCalledWith(
        expect.objectContaining({
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
        })
      );
    });

    expect(screen.getByDisplayValue('36 A/2026')).toBeInTheDocument();
    expect(screen.getByDisplayValue('7/7/2026')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Exportar Informe ALFA/i }));

    await waitFor(() => {
      expect(mockEmitirInforme).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText(/aud-999/i)).toBeInTheDocument();
  });
});
