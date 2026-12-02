export interface MechanicVehicle {
  id: string;
  plate: string;
  model: string;
  ownerName: string;
  reason: string;
  status: 'En revisión' | 'Reparando' | 'Listo para entrega';
}

export const INITIAL_MECHANIC_VEHICLES: MechanicVehicle[] = [
  {
    id: 'MEC-01',
    plate: 'UKY-892-C',
    model: 'Mazda 3 2022',
    ownerName: 'Carlos Morales',
    reason: 'Servicio mayor y revisión de frenos',
    status: 'Reparando',
  },
  {
    id: 'MEC-02',
    plate: 'QRO-123-A',
    model: 'Toyota Hilux 4x4 2021',
    ownerName: 'Roberto Gómez',
    reason: 'Cambio de amortiguadores y alineación',
    status: 'En revisión',
  },
  {
    id: 'MEC-03',
    plate: 'MO-1234-X',
    model: 'Volkswagen Jetta 2020',
    ownerName: 'Ana Lucía Fuentes',
    reason: 'Afinación completa y cambio de balatas',
    status: 'Reparando',
  },
  {
    id: 'MEC-04',
    plate: 'UMX-291-B',
    model: 'Nissan Frontier 2023',
    ownerName: 'Transportes Bajío S.A.',
    reason: 'Mantenimiento preventivo 40,000 km',
    status: 'Listo para entrega',
  },
];
