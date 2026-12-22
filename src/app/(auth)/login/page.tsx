import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import LoginForm from '@/components/auth/LoginForm';
import styles from '@/components/auth/LoginForm.module.css';

export const metadata: Metadata = {
  title: 'Iniciar Sesión — SGRAI',
  description:
    'Portal de autenticación del Sistema de Gestión de Recursos para Atención de Incidentes.',
};

export default function LoginPage() {
  return (
    <main className={styles.pageMain}>
      {/* Contenedor central responsivo del formulario */}
      <div className={styles.pageContent}>
        <Suspense
          fallback={
            <div className={styles.suspenseFallback}>
              Cargando formulario de inicio de sesión...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
