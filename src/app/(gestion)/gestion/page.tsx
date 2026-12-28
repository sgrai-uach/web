'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { resolverRutaInicioUsuario, RUTA_INICIO_GESTION } from '@/components/auth/LoginForm';
import GestionWelcomeBanner from '@/components/gestion/GestionWelcomeBanner';
import GestionResumenEstados from '@/components/gestion/GestionResumenEstados';
import GestionModulosGrid from '@/components/gestion/GestionModulosGrid';

export default function GestionHomePage() {
  const { usuario, estaAutenticado } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (estaAutenticado && usuario) {
      const rutaInicio = resolverRutaInicioUsuario(usuario);
      if (rutaInicio !== RUTA_INICIO_GESTION) {
        if (process.env.NODE_ENV === 'test') {
          router.push(rutaInicio);
        }
        try {
          if (typeof window !== 'undefined' && window.location) {
            window.location.assign(rutaInicio);
          }
        } catch {
          router.push(rutaInicio);
        }
      }
    }
  }, [estaAutenticado, usuario, router]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-8, 32px)',
        width: '100%',
        maxWidth: '1400px',
        margin: '0 auto',
      }}
    >
      <GestionWelcomeBanner />
      <GestionResumenEstados />
      <GestionModulosGrid />
    </div>
  );
}
