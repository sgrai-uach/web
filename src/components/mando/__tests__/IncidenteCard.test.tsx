import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { IncidenteCard } from '../IncidenteCard';
import type { IncidenteResumen } from '@/services/incidentesService';

const mockIncidente: IncidenteResumen = {
  id: 'inc-001',
  codigo: 'INC-58291045',
  codigoSeguimiento: '58291045',
  tipoAfectacion: 'Caída de árbol',
  descripcion: 'Árbol sobre tendido eléctrico',
  direccion: 'Los Robles 300, Isla Teja',
  latitud: -39.8089,
  longitud: -73.2534,
  estado: 'REPORTADO',
  prioridad: 'CRITICA',
  requiereAsistenciaSocial: true,
  fuenteOrigen: 'CHATBOT',
  informanteNombre: 'Vecino Ejemplo',
  cuadranteNombre: 'Isla Teja',
  totalMisiones: 2,
  creadoEn: '2026-09-22T10:00:00Z',
  actualizadoEn: '2026-09-22T10:00:00Z',
};

describe('IncidenteCard', () => {
  it('debe renderizar el código, tipo de afectación, dirección y prioridad crítica', () => {
    const handleClick = vi.fn();
    render(<IncidenteCard incidente={mockIncidente} onClick={handleClick} />);

    expect(screen.getByText('INC-58291045')).toBeDefined();
    expect(screen.getByText('Caída de árbol')).toBeDefined();
    expect(screen.getByText('Los Robles 300, Isla Teja')).toBeDefined();
    expect(screen.getByText('Crítica')).toBeDefined();
    expect(screen.getByText('FIBE')).toBeDefined();
    expect(screen.getByText('2 misiones')).toBeDefined();
    expect(screen.getByText('Isla Teja')).toBeDefined();
  });

  it('debe destacar con fondo rojo la prioridad crítica y amarillo la prioridad alta', () => {
    const { container, unmount } = render(
      <IncidenteCard incidente={mockIncidente} onClick={vi.fn()} />
    );

    const cardCritica = container.firstChild as HTMLElement;
    expect(cardCritica.className).toContain('incidentePrioridadCritica');
    expect(cardCritica.getAttribute('data-prioridad')).toBe('critica');
    expect(cardCritica.getAttribute('aria-label')).toContain('prioridad Crítica');

    unmount();

    const { container: containerAlta } = render(
      <IncidenteCard
        incidente={{ ...mockIncidente, prioridad: 'ALTA' }}
        onClick={vi.fn()}
      />
    );

    const cardAlta = containerAlta.firstChild as HTMLElement;
    expect(cardAlta.className).toContain('incidentePrioridadAlta');
    expect(cardAlta.className).not.toContain('incidentePrioridadCritica');
    expect(cardAlta.getAttribute('data-prioridad')).toBe('alta');
  });

  it('no debe aplicar fondo de nivel de amenaza a prioridades media o baja', () => {
    const { container, rerender } = render(
      <IncidenteCard
        incidente={{ ...mockIncidente, prioridad: 'MEDIA' }}
        onClick={vi.fn()}
      />
    );

    expect((container.firstChild as HTMLElement).className).not.toContain(
      'incidentePrioridadCritica'
    );
    expect((container.firstChild as HTMLElement).className).not.toContain(
      'incidentePrioridadAlta'
    );

    rerender(
      <IncidenteCard
        incidente={{ ...mockIncidente, prioridad: 'BAJA' }}
        onClick={vi.fn()}
      />
    );

    expect((container.firstChild as HTMLElement).className).not.toContain(
      'incidentePrioridadCritica'
    );
    expect((container.firstChild as HTMLElement).className).not.toContain(
      'incidentePrioridadAlta'
    );
  });

  it('conserva el fondo de prioridad junto a los indicadores de verificación y apoyo', () => {
    const { container } = render(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          prioridad: 'ALTA',
          estado: 'EN_ATENCION',
          verificado: true,
          apoyoSolicitado: true,
          requiereCuadrillaAdicional: true,
        }}
        onClick={vi.fn()}
      />
    );

    const card = container.firstChild as HTMLElement;
    expect(card.className).toContain('incidentePrioridadAlta');
    expect(card.className).toContain('incidenteVerificado');
    expect(card.className).toContain('incidenteApoyoSolicitado');
  });

  it('debe invocar onClick al hacer clic sobre la tarjeta', () => {
    const handleClick = vi.fn();
    render(<IncidenteCard incidente={mockIncidente} onClick={handleClick} />);

    const card = screen.getByRole('button', {
      name: /Ver detalles del incidente INC-58291045/i,
    });
    fireEvent.click(card);

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleClick).toHaveBeenCalledWith(mockIncidente);
  });

  it('debe invocar onClick al presionar Enter sobre la tarjeta', () => {
    const handleClick = vi.fn();
    render(<IncidenteCard incidente={mockIncidente} onClick={handleClick} />);

    const card = screen.getByRole('button', {
      name: /Ver detalles del incidente INC-58291045/i,
    });
    fireEvent.keyDown(card, { key: 'Enter' });

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('debe renderizar botón "Asignar Patrulla" en estado DERIVADO_CUADRANTE sin misiones previas y llamar onAsignarPatrulla sin propagar', () => {
    const handleClick = vi.fn();
    const handleAsignar = vi.fn();
    const mockDerivadoSinMisiones: IncidenteResumen = {
      ...mockIncidente,
      estado: 'DERIVADO_CUADRANTE',
      totalMisiones: 0,
    };
    render(
      <IncidenteCard
        incidente={mockDerivadoSinMisiones} // estado: DERIVADO_CUADRANTE, 0 misiones
        onClick={handleClick}
        onAsignarPatrulla={handleAsignar}
      />
    );

    const btnAsignar = screen.getByRole('button', {
      name: /Asignar patrulla verificadora al incidente INC-58291045/i,
    });
    expect(btnAsignar).toBeDefined();

    fireEvent.click(btnAsignar);

    expect(handleAsignar).toHaveBeenCalledTimes(1);
    expect(handleAsignar).toHaveBeenCalledWith(mockDerivadoSinMisiones);
    // No debe abrir el drawer (stopPropagation)
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('NO debe renderizar botón "Asignar Patrulla" cuando el incidente está en estado REPORTADO sin derivar a cuadrante', () => {
    const handleAsignar = vi.fn();
    render(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'REPORTADO', totalMisiones: 0 }}
        onClick={vi.fn()}
        onAsignarPatrulla={handleAsignar}
      />
    );

    expect(
      screen.queryByRole('button', {
        name: /Asignar patrulla verificadora/i,
      })
    ).toBeNull();
  });

  it('NO debe renderizar botón "Asignar Patrulla" si el incidente tiene una misión despachada pendiente de confirmación (tieneMisionDespachada: true)', () => {
    const handleClick = vi.fn();
    const handleAsignar = vi.fn();
    render(
      <IncidenteCard
        incidente={{ ...mockIncidente, tieneMisionDespachada: true }}
        onClick={handleClick}
        onAsignarPatrulla={handleAsignar}
      />
    );

    const btnAsignar = screen.queryByRole('button', {
      name: /Asignar patrulla verificadora/i,
    });
    expect(btnAsignar).toBeNull();
  });

  it('debe renderizar el botón "Confirmación Pendiente" deshabilitado con estilo ámbar cuando tieneMisionDespachada es true en estado DERIVADO_CUADRANTE (H69)', () => {
    const handleAsignar = vi.fn();
    const mockDerivadoDespachado: IncidenteResumen = {
      ...mockIncidente,
      estado: 'DERIVADO_CUADRANTE',
      tieneMisionDespachada: true,
    };

    render(
      <IncidenteCard
        incidente={mockDerivadoDespachado}
        onClick={vi.fn()}
        onAsignarPatrulla={handleAsignar}
      />
    );

    const btnPendiente = screen.getByRole('button', {
      name: /Confirmación pendiente para el incidente INC-58291045/i,
    });
    expect(btnPendiente).toBeDefined();
    expect(btnPendiente).toBeDisabled();
    expect(screen.getByText('Confirmación Pendiente')).toBeDefined();
  });

  it('NO debe renderizar botón "Asignar Patrulla" si el incidente ya está en otro estado (ej. VERIFICANDO)', () => {
    const handleAsignar = vi.fn();
    render(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'VERIFICANDO' }}
        onClick={vi.fn()}
        onAsignarPatrulla={handleAsignar}
      />
    );

    const btnAsignar = screen.queryByRole('button', {
      name: /Asignar patrulla verificadora/i,
    });
    expect(btnAsignar).toBeNull();
  });

  it('debe renderizar botón inactivo "Confirmación Pendiente" si tieneMisionDespachada es true', () => {
    const handleAsignar = vi.fn();
    render(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'DERIVADO_CUADRANTE', tieneMisionDespachada: true }}
        onClick={vi.fn()}
        onAsignarPatrulla={handleAsignar}
      />
    );

    const btnPendiente = screen.getByRole('button', {
      name: /confirmación pendiente para el incidente INC-58291045/i,
    });
    expect(btnPendiente).toBeDefined();
    expect(btnPendiente).toBeDisabled();
    expect(btnPendiente.querySelector('svg.lucide-hourglass')).not.toBeNull();

    // No debe renderizar el botón activo de Asignar Patrulla
    expect(
      screen.queryByRole('button', {
        name: /Asignar patrulla verificadora al incidente INC-58291045/i,
      })
    ).toBeNull();
  });

  it('NO debe renderizar botón "Asignar Patrulla" si puedeAsignarPatrulla es false por falta de permisos (BUG-03)', () => {
    const handleAsignar = vi.fn();
    render(
      <IncidenteCard
        incidente={mockIncidente} // estado: REPORTADO
        onClick={vi.fn()}
        onAsignarPatrulla={handleAsignar}
        puedeAsignarPatrulla={false}
      />
    );

    const btnAsignar = screen.queryByRole('button', {
      name: /Asignar patrulla verificadora/i,
    });
    expect(btnAsignar).toBeNull();
  });

  it('debe exhibir la etiqueta "Verificado en terreno" con tooltip y justificación al reclasificarse (H37)', () => {
    const incidenteReclasificado: IncidenteResumen = {
      ...mockIncidente,
      tipoAfectacion: 'Inundación',
      prioridad: 'ALTA',
      reclasificadoEnTerreno: true,
      justificacionReclasificacion: 'Desborde de río constatado en terreno con anegamiento de viviendas.',
      cambioPrioridadMotivo: 'Desborde de río constatado en terreno con anegamiento de viviendas.',
    };

    render(<IncidenteCard incidente={incidenteReclasificado} onClick={vi.fn()} />);

    expect(screen.getByText('Inundación')).toBeDefined();
    expect(screen.getByText('Alta')).toBeDefined();
    expect(screen.getAllByText('Verificado')).toHaveLength(1);
    expect(screen.getByTestId('badge-verificado')).toBeDefined();
    const tagVerificado = screen.getByTitle(
      /Tipología reclasificada en terreno: Desborde de río constatado en terreno/i
    );
    expect(tagVerificado).toBeDefined();
    expect(tagVerificado.getAttribute('title')).toContain('Prioridad ajustada: Alta');
  });

  it('NO debe renderizar botón "Asignar Patrulla" si el incidente tiene una misión en curso activa (tieneMisionEnCurso: true)', () => {
    const handleAsignar = vi.fn();
    render(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'REPORTADO',
          totalMisiones: 1,
          tieneMisionEnCurso: true,
          tieneMisionDespachada: false,
        }}
        onClick={vi.fn()}
        onAsignarPatrulla={handleAsignar}
        puedeAsignarPatrulla={true}
      />
    );

    const btnAsignar = screen.queryByRole('button', {
      name: /Asignar patrulla verificadora/i,
    });
    expect(btnAsignar).toBeNull();

    const btnPendiente = screen.queryByRole('button', {
      name: /Confirmación pendiente/i,
    });
    expect(btnPendiente).toBeNull();
  });

  it('debe exhibir un único distintivo "Verificado" cuando verificado es true al cargar desde el servidor (con o sin reclasificadoEnTerreno) (BUG-H37-WEB-06)', () => {
    const incidenteVerificadoDesdeApi: IncidenteResumen = {
      ...mockIncidente,
      verificado: true,
      reclasificadoEnTerreno: false,
    };

    const { rerender } = render(
      <IncidenteCard incidente={incidenteVerificadoDesdeApi} onClick={vi.fn()} />
    );

    expect(screen.getAllByText('Verificado')).toHaveLength(1);
    expect(screen.getByTestId('badge-verificado')).toBeDefined();
    expect(
      screen.getByTitle(/Tipología constatada en terreno sin modificaciones/i)
    ).toBeDefined();

    rerender(
      <IncidenteCard
        incidente={{
          ...incidenteVerificadoDesdeApi,
          reclasificadoEnTerreno: true,
          justificacionReclasificacion: 'Inundación verificada presencialmente por patrulla.',
        }}
        onClick={vi.fn()}
      />
    );

    expect(screen.getAllByText('Verificado')).toHaveLength(1);
    expect(
      screen.getByTitle(/Tipología reclasificada en terreno: Inundación verificada presencialmente/i)
    ).toBeDefined();
  });

  it('debe mostrar ícono compacto de prioridad ajustada (sin etiqueta "Ajustada") y tooltip con motivo al hacer hover/focus o cerrar con Escape (HU-38)', () => {
    const handleClickCard = vi.fn();
    const incidenteConPrioridadAjustada: IncidenteResumen = {
      ...mockIncidente,
      prioridad: 'CRITICA',
      prioridadSugerida: 'ALTA',
      justificacionPrioridad: 'Avance rápido del agua hacia dormitorio de adulto mayor postrado.',
      totalReportesTerreno: 2,
      verificado: true,
    };

    render(
      <IncidenteCard
        incidente={incidenteConPrioridadAjustada}
        onClick={handleClickCard}
      />
    );

    const indicadorAjustada = screen.getByTestId('indicador-prioridad-ajustada');
    expect(indicadorAjustada).toBeDefined();
    expect(indicadorAjustada.textContent).toBe('');
    expect(screen.queryByText('Ajustada')).toBeNull();
    expect(
      indicadorAjustada.querySelector('svg.lucide-sliders-horizontal')
    ).not.toBeNull();

    // Hover muestra el tooltip con la comparativa y el motivo
    fireEvent.mouseEnter(indicadorAjustada);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.textContent).toContain('Prioridad ajustada manualmente');
    expect(tooltip.textContent).toContain('Sugerida: Alta → Asignada: Crítica');
    expect(tooltip.textContent).toContain(
      'Avance rápido del agua hacia dormitorio de adulto mayor postrado.'
    );

    // Clic sobre el ícono no debe abrir el drawer de la tarjeta
    fireEvent.click(indicadorAjustada);
    expect(handleClickCard).not.toHaveBeenCalled();

    // Al volver a enfocar y presionar Escape, el tooltip se cierra
    fireEvent.focus(indicadorAjustada);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();

    const badgeReportes = screen.getByTestId('badge-total-reportes-terreno');
    expect(badgeReportes).toBeDefined();
    expect(badgeReportes.textContent).toContain('2 reportes · Rectificado');
  });

  it('muestra botón directo "Derivar a Cuadrante" solo en estado REPORTADO con permiso y sin propagar clic a la tarjeta', () => {
    const handleClick = vi.fn();
    const handleDerivar = vi.fn();
    const { rerender } = render(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'REPORTADO' }}
        onClick={handleClick}
        onDerivarCuadrante={handleDerivar}
        puedeDerivarCuadrante
      />
    );

    const btnDerivar = screen.getByRole('button', {
      name: /Derivar a cuadrante el incidente INC-58291045/i,
    });
    fireEvent.click(btnDerivar);
    expect(handleDerivar).toHaveBeenCalledTimes(1);
    expect(handleClick).not.toHaveBeenCalled();

    // Sin permiso -> oculto
    rerender(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'REPORTADO' }}
        onClick={handleClick}
        onDerivarCuadrante={handleDerivar}
        puedeDerivarCuadrante={false}
      />
    );
    expect(
      screen.queryByRole('button', { name: /Derivar a cuadrante el incidente/i })
    ).toBeNull();

    // En otro estado -> oculto
    rerender(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'VERIFICANDO' }}
        onClick={handleClick}
        onDerivarCuadrante={handleDerivar}
        puedeDerivarCuadrante
      />
    );
    expect(
      screen.queryByRole('button', { name: /Derivar a cuadrante el incidente/i })
    ).toBeNull();
  });

  it('debe mostrar chip "No Abordable" y motivo de descarte cuando el incidente está en estado NO_ABORDABLE (H39)', () => {
    const incidenteNoAbordable: IncidenteResumen = {
      ...mockIncidente,
      estado: 'NO_ABORDABLE',
      requiereAsistenciaSocial: false,
      dictamenTerreno: 'NO_ABORDABLE',
      motivoNoAbordable: 'Falsa alarma constatada en terreno por patrulla.',
      verificado: true,
    };

    render(<IncidenteCard incidente={incidenteNoAbordable} onClick={vi.fn()} />);

    expect(screen.getByText('No Abordable')).toBeDefined();
    const motivoBox = screen.getByTestId('card-motivo-no-abordable');
    expect(motivoBox.textContent).toContain('Falsa alarma constatada en terreno por patrulla.');
    expect(screen.queryByText('Requiere Cuadrilla')).toBeNull();
  });

  it('debe mostrar chips Verificado, FIBE y Requiere Cuadrilla cuando el dictamen de cierre requiere cuadrilla (H39)', () => {
    const incidenteListoCuadrilla: IncidenteResumen = {
      ...mockIncidente,
      estado: 'VERIFICANDO',
      prioridad: 'ALTA',
      verificado: true,
      requiereAsistenciaSocial: true,
      dictamenTerreno: 'REQUIERE_CUADRILLA',
    };

    render(<IncidenteCard incidente={incidenteListoCuadrilla} onClick={vi.fn()} />);

    expect(screen.getByText('Verificado')).toBeDefined();
    expect(screen.getByText('FIBE')).toBeDefined();
    expect(screen.getByText('Requiere Cuadrilla')).toBeDefined();
  });

  it('mantiene chip "Requiere Cuadrilla" si la cuadrilla aún está DESPACHADA sin aceptar y lo oculta al aceptar, llegar a terreno o completar faenas (HU-40)', () => {
    const { rerender } = render(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'EN_ATENCION',
          verificado: true,
          dictamenTerreno: 'REQUIERE_CUADRILLA',
          cuadrillaAceptada: false,
          tieneMisionDespachada: true,
          tieneMisionEnCurso: false,
        }}
        onClick={vi.fn()}
      />
    );

    expect(screen.getByTestId('badge-requiere-cuadrilla')).toBeDefined();

    rerender(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'EN_ATENCION',
          verificado: true,
          dictamenTerreno: 'REQUIERE_CUADRILLA',
          cuadrillaAceptada: true,
          tieneMisionEnCurso: true,
        }}
        onClick={vi.fn()}
      />
    );
    expect(screen.queryByTestId('badge-requiere-cuadrilla')).toBeNull();

    rerender(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'EN_ATENCION',
          verificado: true,
          dictamenTerreno: 'REQUIERE_CUADRILLA',
          cuadrillaEnTerreno: true,
        }}
        onClick={vi.fn()}
      />
    );
    expect(screen.queryByTestId('badge-requiere-cuadrilla')).toBeNull();

    rerender(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'EN_ATENCION',
          verificado: true,
          dictamenTerreno: 'REQUIERE_CUADRILLA',
          faenasCuadrillaCompletadas: true,
        }}
        onClick={vi.fn()}
      />
    );
    expect(screen.queryByTestId('badge-requiere-cuadrilla')).toBeNull();

    rerender(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'RESUELTO',
          verificado: true,
          dictamenTerreno: 'REQUIERE_CUADRILLA',
          cuadrillaAceptada: false,
        }}
        onClick={vi.fn()}
      />
    );
    expect(screen.queryByTestId('badge-requiere-cuadrilla')).toBeNull();
  });

  it('muestra el indicador directo de lectura/no lectura en la tarjeta Kanban según trazabilidadNotificacion', () => {
    const { rerender } = render(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'VERIFICANDO' }}
        onClick={vi.fn()}
        trazabilidadNotificacion="PENDIENTE_ENVIO"
      />
    );

    const cardOffline = screen.getByTestId('card-trazabilidad-inc-001');
    expect(cardOffline.textContent).toContain('NO LEÍDA');
    expect(cardOffline.textContent).toContain('Sin señal / offline');
    expect(cardOffline.style.borderRadius).toBe('0px');

    rerender(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'VERIFICANDO' }}
        onClick={vi.fn()}
        trazabilidadNotificacion="LEIDA"
      />
    );

    const cardLeida = screen.getByTestId('card-trazabilidad-inc-001');
    expect(cardLeida.textContent).toContain('LEÍDA');
    expect(cardLeida.textContent).toContain('Leída por operador en terreno');
    expect(/\p{Extended_Pictographic}/u.test(cardLeida.textContent || '')).toBe(false);
  });

  it('muestra aviso SIN ACUSE en tarjetas VERIFICANDO sin confirmación recibida aún', () => {
    render(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'VERIFICANDO' }}
        onClick={vi.fn()}
      />
    );

    const aviso = screen.getByTestId('card-trazabilidad-pendiente-inc-001');
    expect(aviso.textContent).toContain('SIN ACUSE');
    expect(aviso.textContent).toContain('Lectura aún no confirmada');
    expect(aviso.style.flexDirection).toBe('column');
    expect(aviso.style.flexShrink).toBe('0');
    expect(aviso.style.overflow).toBe('hidden');
    expect(aviso.style.borderRadius).toBe('0px');
  });

  it('muestra aviso SIN ACUSE en tarjetas EN_ATENCION con misión de cuadrilla sin acuse y etiquetas específicas para CUADRILLA', () => {
    const { rerender } = render(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'EN_ATENCION',
          tieneMisionDespachada: true,
          totalMisiones: 2,
        }}
        onClick={vi.fn()}
      />
    );

    expect(screen.getByTestId('card-trazabilidad-pendiente-inc-001').textContent).toContain(
      'SIN ACUSE'
    );

    rerender(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'EN_ATENCION',
          trazabilidadTipoUnidad: 'CUADRILLA',
          totalMisiones: 2,
        }}
        onClick={vi.fn()}
        trazabilidadNotificacion="LEIDA"
      />
    );

    const cardCuadrilla = screen.getByTestId('card-trazabilidad-inc-001');
    expect(cardCuadrilla.textContent).toContain('LEÍDA');
    expect(cardCuadrilla.textContent).toContain('Leída por la cuadrilla');
  });

  it('mantiene diseño apilado y contenido contenido dentro de la caja de trazabilidad ante direcciones extensas', () => {
    const direccionLarga = 'a'.repeat(120);
    render(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'VERIFICANDO',
          direccion: direccionLarga,
        }}
        onClick={vi.fn()}
        trazabilidadNotificacion="RECIBIDA"
      />
    );

    const cardBox = screen.getByTestId('card-trazabilidad-inc-001');
    expect(cardBox.style.flexDirection).toBe('column');
    expect(cardBox.style.flexShrink).toBe('0');
    expect(cardBox.style.width).toBe('100%');
    expect(cardBox.style.overflow).toBe('hidden');
    expect(cardBox.style.borderRadius).toBe('0px');
    expect(cardBox.textContent).toContain('RECIBIDA (SIN LEER)');
    expect(cardBox.textContent).toContain('Recibida · pendiente lectura');
    expect(screen.getByText(direccionLarga)).toBeDefined();
  });

  it('HU-42: muestra el chip "En terreno" (badge-llegada-terreno) cuando cuadrillaEnTerreno es true en EN_ATENCION', () => {
    render(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'EN_ATENCION',
          cuadrillaEnTerreno: true,
        }}
        onClick={vi.fn()}
      />
    );

    const badge = screen.getByTestId('badge-llegada-terreno');
    expect(badge.textContent).toContain('En terreno');
    expect(screen.queryByTestId('badge-sin-llegada-terreno')).toBeNull();
  });

  it('HU-42: muestra el chip "Sin llegada a terreno" (badge-sin-llegada-terreno) cuando cuadrillaEnTerreno es false en EN_ATENCION', () => {
    render(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'EN_ATENCION',
          cuadrillaEnTerreno: false,
        }}
        onClick={vi.fn()}
      />
    );

    const badge = screen.getByTestId('badge-sin-llegada-terreno');
    expect(badge.textContent).toContain('Sin llegada a terreno');
    expect(screen.queryByTestId('badge-llegada-terreno')).toBeNull();
  });

  it('HU-68: muestra chip "Faenas finalizadas", chip de terreno en alerta y omite "Rectificado" cuando está EN_ATENCION', () => {
    const incidenteCuadrillaCerrada: IncidenteResumen = {
      ...mockIncidente,
      estado: 'EN_ATENCION',
      verificado: true,
      faenasCuadrillaCompletadas: true,
      estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO',
      totalReportesTerreno: 3,
    };

    const { container } = render(<IncidenteCard incidente={incidenteCuadrillaCerrada} onClick={vi.fn()} />);

    expect((container.firstChild as HTMLElement).className).toContain('incidenteFaenasFinalizadas');
    expect(screen.getByTestId('badge-faenas-finalizadas').textContent).toContain('Faenas finalizadas');
    expect(screen.getByTestId('badge-estado-terreno-card').textContent).toContain(
      'Terreno: Requiere seguimiento'
    );
    const badgeReportes = screen.getByTestId('badge-total-reportes-terreno');
    expect(badgeReportes.textContent).toBe('3 reportes');
    expect(badgeReportes.textContent).not.toContain('Rectificado');
  });

  describe('HU-86: acción de resolución formal', () => {
    const incidenteEnAtencion: IncidenteResumen = {
      ...mockIncidente,
      estado: 'EN_ATENCION',
      totalMisiones: 1,
      tieneMisionDespachada: false,
      tieneMisionEnCurso: false,
      faenasCuadrillaCompletadas: true,
    };

    it('muestra "Resolver incidente" y llama onResolver sin propagar el clic a la tarjeta', () => {
      const handleClick = vi.fn();
      const handleResolver = vi.fn();

      render(
        <IncidenteCard
          incidente={incidenteEnAtencion}
          onClick={handleClick}
          onResolver={handleResolver}
          puedeResolver
        />
      );

      const btnResolver = screen.getByRole('button', {
        name: /Resolver incidente INC-58291045/i,
      });
      fireEvent.click(btnResolver);

      expect(handleResolver).toHaveBeenCalledTimes(1);
      expect(handleResolver).toHaveBeenCalledWith(incidenteEnAtencion);
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('no muestra la acción si el usuario no tiene permiso', () => {
      render(
        <IncidenteCard
          incidente={incidenteEnAtencion}
          onClick={vi.fn()}
          onResolver={vi.fn()}
          puedeResolver={false}
        />
      );

      expect(
        screen.queryByRole('button', { name: /Resolver incidente INC-58291045/i })
      ).toBeNull();
    });

    it('no muestra la acción si existe una misión en curso', () => {
      render(
        <IncidenteCard
          incidente={{ ...incidenteEnAtencion, tieneMisionEnCurso: true }}
          onClick={vi.fn()}
          onResolver={vi.fn()}
          puedeResolver
        />
      );

      expect(
        screen.queryByRole('button', { name: /Resolver incidente INC-58291045/i })
      ).toBeNull();
    });

    it('no muestra la acción si el incidente no tiene misiones tácticas', () => {
      render(
        <IncidenteCard
          incidente={{ ...incidenteEnAtencion, totalMisiones: 0 }}
          onClick={vi.fn()}
          onResolver={vi.fn()}
          puedeResolver
        />
      );

      expect(
        screen.queryByRole('button', { name: /Resolver incidente INC-58291045/i })
      ).toBeNull();
    });
  });

  it('HU-44: muestra badge "Apoyo Solicitado", extracto y tooltip cuando apoyoSolicitado es true y los oculta cuando es false', () => {
    const incidenteConApoyo: IncidenteResumen = {
      ...mockIncidente,
      estado: 'EN_ATENCION',
      apoyoSolicitado: true,
      detalleApoyoRequerido: 'Se solicita motoniveladora y cuadrilla adicional de despeje',
    };

    const { container, rerender } = render(
      <IncidenteCard incidente={incidenteConApoyo} onClick={vi.fn()} />
    );

    expect((container.firstChild as HTMLElement).className).toContain('incidenteApoyoAmbar');
    expect((container.firstChild as HTMLElement).className).not.toContain('incidenteApoyoSolicitado');
    const badge = screen.getByTestId('badge-apoyo-solicitado');
    expect(badge.textContent).toContain('Apoyo Solicitado');
    expect(badge.getAttribute('title')).toContain(
      'Se solicita motoniveladora y cuadrilla adicional de despeje'
    );
    const detalleBox = screen.getByTestId('card-detalle-apoyo');
    expect(detalleBox.textContent).toContain(
      'Se solicita motoniveladora y cuadrilla adicional de despeje'
    );

    rerender(
      <IncidenteCard
        incidente={{ ...mockIncidente, estado: 'EN_ATENCION', apoyoSolicitado: false }}
        onClick={vi.fn()}
      />
    );

    expect(screen.queryByTestId('badge-apoyo-solicitado')).toBeNull();
    expect(screen.queryByTestId('card-detalle-apoyo')).toBeNull();
  });

  it('HU-44: diferencia destacado ámbar (sin cuadrilla adicional) vs rojo + badge "Cuadrilla adicional solicitada"', () => {
    const incAmbar: IncidenteResumen = {
      ...mockIncidente,
      estado: 'EN_ATENCION',
      apoyoSolicitado: true,
      requiereCuadrillaAdicional: false,
      detalleApoyoRequerido: 'Se requiere combustible adicional',
    };

    const { container, rerender } = render(<IncidenteCard incidente={incAmbar} onClick={vi.fn()} />);
    expect((container.firstChild as HTMLElement).className).toContain('incidenteApoyoAmbar');
    expect(screen.getByTestId('badge-apoyo-solicitado')).toBeDefined();
    expect(screen.queryByTestId('badge-cuadrilla-adicional-solicitada')).toBeNull();

    rerender(
      <IncidenteCard
        incidente={{
          ...incAmbar,
          requiereCuadrillaAdicional: true,
          detalleApoyoRequerido: 'Se requiere segunda cuadrilla electrica',
        }}
        onClick={vi.fn()}
      />
    );
    expect((container.firstChild as HTMLElement).className).not.toContain('incidenteApoyoAmbar');
    expect((container.firstChild as HTMLElement).className).toContain('incidenteApoyoSolicitado');
    expect(screen.getByTestId('badge-cuadrilla-adicional-solicitada').textContent).toContain(
      'Cuadrilla adicional solicitada'
    );
  });

  it('oculta "Leída por la cuadrilla" y "SIN ACUSE" en VERIFICANDO cuando ya fue verificado y no tiene misión activa tras rechazo', () => {
    render(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          estado: 'VERIFICANDO',
          verificado: true,
          tieneMisionDespachada: false,
          trazabilidadNotificacion: null,
          trazabilidadMisionId: null,
          trazabilidadTipoUnidad: null,
        }}
        onClick={vi.fn()}
      />
    );

    expect(screen.queryByTestId('card-trazabilidad-inc-001')).toBeNull();
    expect(screen.queryByTestId('card-trazabilidad-pendiente-inc-001')).toBeNull();
    expect(screen.queryByText(/Leída por la cuadrilla/i)).toBeNull();
    expect(screen.queryByText(/SIN ACUSE/i)).toBeNull();
  });

  it('HU-25: habilita "Derivar a Asistencia Social" solo en RESUELTO con personas afectadas o requiereAsistenciaSocial y sin derivación previa', () => {
    const onDerivar = vi.fn();

    // 1. RESUELTO con personasAfectadas > 0 -> muestra botón y chip damnificados
    const resueltoConDamnificados: IncidenteResumen = {
      ...mockIncidente,
      id: 'inc-res-1',
      estado: 'RESUELTO',
      personasAfectadas: 3,
      requiereAsistenciaSocial: false,
    };
    const { rerender } = render(
      <IncidenteCard
        incidente={resueltoConDamnificados}
        onClick={vi.fn()}
        onDerivarAsistenciaSocial={onDerivar}
        puedeDerivarAsistenciaSocial
      />
    );
    expect(screen.getByTestId('badge-personas-afectadas')).toHaveTextContent('3 damnificados');
    const btnDerivar = screen.getByRole('button', { name: /Derivar incidente/i });
    fireEvent.click(btnDerivar);
    expect(onDerivar).toHaveBeenCalledWith(resueltoConDamnificados);

    // 2. RESUELTO sin personas afectadas ni requiereAsistenciaSocial -> NO muestra botón
    rerender(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          id: 'inc-res-2',
          estado: 'RESUELTO',
          personasAfectadas: 0,
          requiereAsistenciaSocial: false,
        }}
        onClick={vi.fn()}
        onDerivarAsistenciaSocial={onDerivar}
        puedeDerivarAsistenciaSocial
      />
    );
    expect(screen.queryByRole('button', { name: /Derivar incidente/i })).not.toBeInTheDocument();

    // 3. EN_ATENCION con personasAfectadas > 0 -> NO muestra botón
    rerender(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          id: 'inc-at-1',
          estado: 'EN_ATENCION',
          personasAfectadas: 3,
          requiereAsistenciaSocial: true,
        }}
        onClick={vi.fn()}
        onDerivarAsistenciaSocial={onDerivar}
        puedeDerivarAsistenciaSocial
      />
    );
    expect(screen.queryByRole('button', { name: /Derivar incidente/i })).not.toBeInTheDocument();

    // 4. RESUELTO ya derivado (ASIGNADO) -> muestra chip Derivado FIBE y oculta botón
    rerender(
      <IncidenteCard
        incidente={{
          ...resueltoConDamnificados,
          asistenciaSocial: {
            id: 'ev-1',
            codigo: 'AS-2026-0008',
            estado: 'ASIGNADO',
            asistenteSocialNombre: 'Camila Soto',
          },
        }}
        onClick={vi.fn()}
        onDerivarAsistenciaSocial={onDerivar}
        puedeDerivarAsistenciaSocial
      />
    );
    expect(screen.getByTestId('badge-derivado-fibe')).toHaveTextContent('Derivado FIBE');
    expect(screen.getByTestId('resumen-derivacion-social-card')).toHaveTextContent('Camila Soto');
    expect(screen.queryByRole('button', { name: /Derivar incidente/i })).not.toBeInTheDocument();

    // 5. RESUELTO con evento social PENDIENTE -> muestra chip FIBE Pendiente y botón Asignar Asistente Social
    rerender(
      <IncidenteCard
        incidente={{
          ...mockIncidente,
          id: 'inc-pend-1',
          codigo: 'INC-2026-0008',
          estado: 'RESUELTO',
          personasAfectadas: 0,
          requiereAsistenciaSocial: false,
          asistenciaSocial: {
            id: 'ev-pend-1',
            codigo: 'AS-2026-0009',
            estado: 'PENDIENTE',
          },
        }}
        onClick={vi.fn()}
        onDerivarAsistenciaSocial={onDerivar}
        puedeDerivarAsistenciaSocial
      />
    );
    expect(screen.getByTestId('badge-evento-social-pendiente')).toHaveTextContent('FIBE Pendiente');
    expect(
      screen.getByRole('button', { name: /Asignar Asistente Social al incidente INC-2026-0008/i })
    ).toBeInTheDocument();
  });

  it('aplica data-prioridad y clase de fondo semántico para cada nivel sin perder clases tácticas', () => {
    const casos: Array<{
      prioridad: IncidenteResumen['prioridad'];
      claseEsperada: string | null;
    }> = [
      { prioridad: 'CRITICA', claseEsperada: 'incidentePrioridadCritica' },
      { prioridad: 'ALTA', claseEsperada: 'incidentePrioridadAlta' },
      { prioridad: 'MEDIA', claseEsperada: null },
      { prioridad: 'BAJA', claseEsperada: null },
    ];

    const { container, rerender } = render(
      <IncidenteCard incidente={{ ...mockIncidente, prioridad: 'CRITICA' }} onClick={vi.fn()} />
    );

    for (const caso of casos) {
      rerender(
        <IncidenteCard
          incidente={{
            ...mockIncidente,
            prioridad: caso.prioridad,
            verificado: true,
            apoyoSolicitado: caso.prioridad === 'ALTA',
          }}
          onClick={vi.fn()}
        />
      );
      const card = container.firstChild as HTMLElement;
      expect(card.getAttribute('data-prioridad')).toBe(caso.prioridad.toLowerCase());
      if (caso.claseEsperada) {
        expect(card.className).toContain(caso.claseEsperada);
      } else {
        expect(card.className).not.toContain('incidentePrioridad');
      }
      expect(card.className).toContain('incidenteVerificado');
      if (caso.prioridad === 'ALTA') {
        expect(card.className).toContain('incidenteApoyoAmbar');
      }
    }
  });
});
