import { describe, expect, it } from 'vitest';
import { NAV_GROUPS } from '@/components/layout/navItems';
import { ICONO_PATRULLA, ICONO_ROLES } from '@/lib/constants/moduleIcons';
import {
  formatearFuenteOrigen,
  formatearModuloRol,
  formatearNivelAlerta,
} from '@/lib/utils/estadoUtils';
import { formatearFechaHoraChile, formatearHoraChile } from '@/lib/utils/timeUtils';

describe('Regresión: Estandarización UI, íconos, formato 24h y enums humanos', () => {
  it('asigna íconos distintos para Patrullas Verificadoras y Roles y Permisos en NAV_GROUPS', () => {
    const allItems = NAV_GROUPS.flatMap((g) => g.items);
    const patrullas = allItems.find((i) => i.id === 'patrullas-admin');
    const roles = allItems.find((i) => i.id === 'roles-permisos');

    expect(patrullas).toBeDefined();
    expect(roles).toBeDefined();
    expect(patrullas?.icon).toBe(ICONO_PATRULLA);
    expect(roles?.icon).toBe(ICONO_ROLES);
    expect(patrullas?.icon).not.toBe(roles?.icon);
  });

  it('transforma LLAMADA_TELEFONICA y TELEFONO a Central Telefónica sin exponer enums crudos', () => {
    expect(formatearFuenteOrigen('LLAMADA_TELEFONICA')).toBe('Central Telefónica');
    expect(formatearFuenteOrigen('TELEFONO')).toBe('Central Telefónica');
    expect(formatearFuenteOrigen('WEB')).toBe('Portal Web');
    expect(formatearFuenteOrigen('CHATBOT')).toBe('Chatbot Municipal');
  });

  it('formatea niveles de alerta ATP y módulos RBAC en español legible', () => {
    expect(formatearNivelAlerta('VERDE')).toBe('Alerta Verde');
    expect(formatearNivelAlerta('TEMPRANA_PREVENTIVA')).toBe('Alerta Temprana Preventiva');
    expect(formatearNivelAlerta('AMARILLA')).toBe('Alerta Amarilla');
    expect(formatearNivelAlerta('ROJA')).toBe('Alerta Roja');

    expect(formatearModuloRol('asistencia_social')).toBe('Asistencia Social');
    expect(formatearModuloRol('eventos_atp')).toBe('Eventos ATP');
    expect(formatearModuloRol('puntos_criticos')).toBe('Puntos Críticos');
    expect(formatearModuloRol('geolocalizacion')).toBe('Geolocalización');
  });

  it('formatea fechas y horas estrictamente en formato 24 horas (sin AM/PM ni a. m./p. m.)', () => {
    const madrugada = '2026-07-07T04:15:00.000Z'; // 00:15 CLT (-04:00)
    const tarde = '2026-07-07T19:45:00.000Z'; // 15:45 CLT (-04:00)

    const fechaMadrugada = formatearFechaHoraChile(madrugada);
    const fechaTarde = formatearFechaHoraChile(tarde);
    const horaMadrugada = formatearHoraChile(madrugada);
    const horaTarde = formatearHoraChile(tarde);

    expect(horaMadrugada).toBe('00:15');
    expect(horaTarde).toBe('15:45');
    expect(fechaMadrugada).toContain('00:15');
    expect(fechaTarde).toContain('15:45');

    for (const texto of [fechaMadrugada, fechaTarde, horaMadrugada, horaTarde]) {
      expect(texto).not.toMatch(/\b(am|pm|a\.\s*m\.|p\.\s*m\.)\b/i);
    }
  });
});
