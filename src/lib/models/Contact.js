import { query } from '../db.js';

export async function createContact({ name, phone, email, subject, message }) {
  const normalizedEmail = String(email || '').toLowerCase();
  const createdAt = new Date();

  const result = await query(
    `INSERT INTO contacts (
      name,
      phone,
      email,
      subject,
      message
    ) VALUES (?, ?, ?, ?, ?)`,
    [name, phone, normalizedEmail, subject, message]
  );

  return {
    id: result?.insertId ?? null,
    name,
    phone,
    email: normalizedEmail,
    subject,
    message,
    createdAt,
  };
}
