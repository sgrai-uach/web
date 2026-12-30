import React from 'react';
import { Wrench } from 'lucide-react';
import { ModalKeyValueGrid, ModalSectionCard, type ModalKeyValueItem } from '@/components/common/modal';
import type { DetallesRecursoTecnico } from '@/types/recurso';

interface RecursoDetalleSpecsProps {
  detalles: DetallesRecursoTecnico;
}

export default function RecursoDetalleSpecs({ detalles: d }: RecursoDetalleSpecsProps) {
  const tieneSpecs = Object.keys(d).length > 0;
  if (!tieneSpecs) return null;

  const items: ModalKeyValueItem[] = [];
  if (d.patente) items.push({ label: 'Patente', value: String(d.patente) });
  if (d.numeroSerie) items.push({ label: 'Nº Serie', value: String(d.numeroSerie) });
  if (d.marca) items.push({ label: 'Marca', value: String(d.marca) });
  if (d.modelo) items.push({ label: 'Modelo', value: String(d.modelo) });
  if (d.anio) items.push({ label: 'Año', value: String(d.anio) });
  if (d.kilometraje !== undefined) items.push({ label: 'Kilometraje', value: `${String(d.kilometraje)} km` });
  if (d.tipoCombustible) items.push({ label: 'Combustible', value: String(d.tipoCombustible) });
  if (d.capacidadPasajeros) items.push({ label: 'Pasajeros', value: String(d.capacidadPasajeros) });
  if (d.numeroChasis) items.push({ label: 'VIN/Chasis', value: String(d.numeroChasis) });
  if (d.capacidadCargaKg) items.push({ label: 'Capacidad', value: `${String(d.capacidadCargaKg)} kg` });
  if (d.alcanceMaximoMetros) items.push({ label: 'Alcance', value: `${String(d.alcanceMaximoMetros)} m` });
  if (d.tipoGrua) items.push({ label: 'Tipo Grúa', value: String(d.tipoGrua) });
  if (d.horometro !== undefined) items.push({ label: 'Horómetro', value: `${String(d.horometro)} hrs` });
  if (d.caudalMaximoLpm) items.push({ label: 'Caudal', value: `${String(d.caudalMaximoLpm)} L/min` });
  if (d.diametroPulgadas) items.push({ label: 'Diámetro', value: `${String(d.diametroPulgadas)}"` });
  if (d.potenciaHp) items.push({ label: 'Potencia', value: `${String(d.potenciaHp)} HP` });

  if (items.length === 0) return null;

  return (
    <ModalSectionCard
      title="Especificaciones Técnicas"
      icon={<Wrench size={16} aria-hidden="true" />}
    >
      <ModalKeyValueGrid columns="auto" items={items} />
    </ModalSectionCard>
  );
}
