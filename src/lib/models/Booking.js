import { query } from '../db.js';

export const PROPERTY_TYPES = ['1 RK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Office', 'Other'];
export const SERVICE_OPTIONS = [
  'Packing',
  'Loading',
  'Transportation',
  'Unloading',
  'Unpacking',
];
export const BOOKING_STATUSES = ['pending', 'contacted', 'quoted', 'confirmed', 'cancelled'];

export async function bookingExists(bookingId) {
  const rows = await query(
    'SELECT 1 AS found FROM bookings WHERE booking_id = ? LIMIT 1',
    [bookingId]
  );
  return Array.isArray(rows) && rows.length > 0;
}

export async function createBooking({
  bookingId,
  name,
  phone,
  email = '',
  pickupLocation,
  dropLocation,
  propertyType,
  movingDate,
  services,
  message = '',
  status = 'pending',
}) {
  const movingDateSql =
    movingDate instanceof Date
      ? movingDate.toISOString().slice(0, 10)
      : String(movingDate).slice(0, 10);
  const servicesJson = JSON.stringify(services);
  const createdAt = new Date();

  const result = await query(
    `INSERT INTO bookings (
      booking_id,
      name,
      phone,
      email,
      pickup_location,
      drop_location,
      property_type,
      moving_date,
      services,
      message,
      status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      bookingId,
      name,
      phone,
      String(email || '').toLowerCase(),
      pickupLocation,
      dropLocation,
      propertyType,
      movingDateSql,
      servicesJson,
      message || '',
      status,
    ]
  );

  return {
    id: result?.insertId ?? null,
    bookingId,
    name,
    phone,
    email: String(email || '').toLowerCase(),
    pickupLocation,
    dropLocation,
    propertyType,
    movingDate: new Date(`${movingDateSql}T00:00:00.000Z`),
    services,
    message: message || '',
    status,
    createdAt,
  };
}
