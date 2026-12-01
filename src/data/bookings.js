export const mockBookings = [
  {
    id: 1,
    status: 'scheduled',
    customer: {name: 'Matti Virtanen', phone: '+358401234567'},
    items: [
      {service_name: 'Oil change', vehicle_description: 'Toyota Corolla, ABC-123', booking_time: '2026-12-01T09:00:00', customer_notes: 'Please check the tire pressure.'},
      {service_name: 'Brake check', vehicle_description: 'Toyota Corolla, ABC-123', booking_time: '2026-12-01T09:00:00', customer_notes: null},
    ],
  },
  {
    id: 2,
    status: 'scheduled',
    customer: {name: 'Anna Korhonen', phone: '+358501112233'},
    items: [
      {service_name: 'Tire change', vehicle_description: 'Volkswagen Golf, XYZ-987', booking_time: '2026-12-02T13:30:00', customer_notes: 'Winter tires are in the trunk.'},
    ],
  },
  {
    id: 3,
    status: 'in_progress',
    customer: {name: 'Jari Nieminen', phone: '+358442223344'},
    items: [
      {service_name: 'Diagnostics', vehicle_description: 'Skoda Octavia, KLM-456', booking_time: '2026-11-30T08:00:00', customer_notes: 'Check engine light is on.'},
    ],
  },
  {
    id: 4,
    status: 'completed',
    customer: {name: 'Laura Mäkinen', phone: '+358405556677'},
    items: [
      {service_name: 'AC service', vehicle_description: 'Volvo V60, ROP-321', booking_time: '2026-11-27T11:00:00', customer_notes: null},
    ],
  },
  {
    id: 5,
    status: 'cancelled',
    customer: {name: 'Pekka Laine', phone: '+358409998877'},
    items: [
      {service_name: 'Wheel alignment', vehicle_description: 'Ford Focus, TUV-654', booking_time: '2026-11-29T15:00:00', customer_notes: null},
    ],
  },
];
