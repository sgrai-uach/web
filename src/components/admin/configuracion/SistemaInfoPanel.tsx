'use client';

import React from 'react';
import { Activity, Database, Map, RefreshCw, Server, Shield, Tags } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import type { SistemaInfo } from '@/types/sistema';

interface SistemaInfoPanelProps {
  info: SistemaInfo | null;
  cargando: boolean;
  onRefrescar: () => void;
}

function formatearUptime(segundos: number): string {
  const dias = Math.floor(segundos / 86400);
  const horas = Math.floor((segundos % 86400) / 3600);
  const mins = Math.floor((segundos % 3600) / 60);
  const partes: string[] = [];
  if (dias > 0) partes.push(`${dias}d`);
  if (horas > 0) partes.push(`${horas}h`);
  partes.push(`${mins}m`);
  return partes.join(' ');
}

export default function SistemaInfoPanel({
  info,
  cargando,
  onRefrescar,
}: SistemaInfoPanelProps) {
  if (cargando && !info) {
    return (
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #DFE3E8',
          padding: '2rem',
          color: '#5F676E',
          fontSize: '0.875rem',
        }}
      >
        Cargando información del sistema...
      </div>
    );
  }

  if (!info) {
    return null;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Heading as="h2" variant="h3" color="teal" noMargin>
          Estado e Información General
        </Heading>
        <Button type="button" variant="outline" size="sm" onClick={onRefrescar} disabled={cargando}>
          <RefreshCw size={14} aria-hidden="true" />
          Actualizar
        </Button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1rem',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DFE3E8',
            borderTop: '4px solid var(--color-primary-teal, #1B6F7D)',
            padding: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Server size={18} color="#1B6F7D" aria-hidden="true" />
            <Heading as="h3" variant="h4" color="charcoal" noMargin>
              Aplicación y Entorno
            </Heading>
          </div>
          <dl style={{ display: 'grid', gap: '0.5rem', fontSize: '0.84rem', margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
              <dt style={{ color: '#5F676E' }}>Versión API:</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{info.sistema.version}</dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
              <dt style={{ color: '#5F676E' }}>Entorno:</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{info.sistema.entorno}</dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
              <dt style={{ color: '#5F676E' }}>Node.js:</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{info.sistema.nodeVersion}</dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
              <dt style={{ color: '#5F676E' }}>Tiempo Activo:</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>
                {formatearUptime(info.sistema.uptimeSegundos)}
              </dd>
            </div>
          </dl>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DFE3E8',
            borderTop: '4px solid var(--color-primary-teal-dark, #14505A)',
            padding: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Database size={18} color="#14505A" aria-hidden="true" />
            <Heading as="h3" variant="h4" color="charcoal" noMargin>
              Servicios Conectados
            </Heading>
          </div>
          <dl style={{ display: 'grid', gap: '0.65rem', fontSize: '0.84rem', margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <dt style={{ color: '#5F676E' }}>Base de Datos:</dt>
              <dd style={{ margin: 0 }}>
                <Chip
                  variant={info.servicios.baseDatos.estado === 'OK' ? 'success' : 'danger'}
                  size="sm"
                >
                  {info.servicios.baseDatos.estado === 'OK' ? 'Operativa' : 'Error'}
                </Chip>
              </dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
              <dt style={{ color: '#5F676E' }}>Motor:</dt>
              <dd style={{ margin: 0, fontWeight: 600, textAlign: 'right' }}>
                {info.servicios.baseDatos.motor}
              </dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <dt style={{ color: '#5F676E' }}>Redis / Caché:</dt>
              <dd style={{ margin: 0 }}>
                <Chip
                  variant={
                    info.servicios.redis.estado === 'OK'
                      ? 'success'
                      : info.servicios.redis.estado === 'NO_CONFIGURADO'
                        ? 'neutral'
                        : 'danger'
                  }
                  size="sm"
                >
                  {info.servicios.redis.estado === 'OK'
                    ? 'Conectado'
                    : info.servicios.redis.estado === 'NO_CONFIGURADO'
                      ? 'No configurado'
                      : 'Desconectado'}
                </Chip>
              </dd>
            </div>
          </dl>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DFE3E8',
            borderTop: '4px solid var(--color-accent-mint, #4FAE9B)',
            padding: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Activity size={18} color="#4FAE9B" aria-hidden="true" />
            <Heading as="h3" variant="h4" color="charcoal" noMargin>
              Resumen de Catálogos
            </Heading>
          </div>
          <dl style={{ display: 'grid', gap: '0.5rem', fontSize: '0.84rem', margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <dt style={{ color: '#5F676E', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Shield size={14} aria-hidden="true" />
                Roles registrados:
              </dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{info.resumen.totalRoles}</dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <dt style={{ color: '#5F676E' }}>Permisos en matriz:</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{info.resumen.totalPermisos}</dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <dt style={{ color: '#5F676E', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Tags size={14} aria-hidden="true" />
                Tipos de afectación activos:
              </dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>
                {info.resumen.tiposAfectacionActivos} / {info.resumen.tiposAfectacionTotales}
              </dd>
            </div>
            {typeof info.resumen.cuadrantesActivos === 'number' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <dt style={{ color: '#5F676E', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Map size={14} aria-hidden="true" />
                  Cuadrantes activos:
                </dt>
                <dd style={{ margin: 0, fontWeight: 700 }}>
                  {info.resumen.cuadrantesActivos} / {info.resumen.cuadrantesTotales ?? info.resumen.cuadrantesActivos}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}
