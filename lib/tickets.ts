import { randomInt } from 'node:crypto';
import { getDatabase } from '@netlify/database';

// Server-only: the connection string is supplied by Netlify at runtime.
export type Booking = { ticketCode: string; name: string; guests: number };

export const MAX_NAME_LENGTH = 80;
export const MAX_GUESTS = 20;

// No 0/O or 1/I/L, so codes are easy to read out at the door.
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const MAX_CODE_ATTEMPTS = 5;

let database: ReturnType<typeof getDatabase> | undefined;

function makeTicketCode() {
  const chars = Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
  return `TCE-${chars.slice(0, 4)}-${chars.slice(4)}`;
}

/** Returns the cleaned booking details, or null when they are not valid. */
export function parseBooking(body: unknown): Omit<Booking, 'ticketCode'> | null {
  if (typeof body !== 'object' || body === null) return null;
  const { name: rawName, guests } = body as Record<string, unknown>;
  if (typeof rawName !== 'string') return null;
  // Control characters would make the downloaded SVG ticket invalid.
  const name = rawName.toWellFormed().replace(/[\p{Cc}\uFFFE\uFFFF]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!/\p{L}/u.test(name) || name.length > MAX_NAME_LENGTH) return null;
  if (typeof guests !== 'number' || !Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) return null;
  return { name, guests };
}

/** Resolves only once the row is stored; throws if the booking could not be saved. */
export async function saveBooking({ name, guests }: Omit<Booking, 'ticketCode'>): Promise<Booking> {
  database ??= getDatabase();
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const rows = await database.sql<{ ticket_code: string; name: string; guests: number }>`
      INSERT INTO tickets (ticket_code, name, guests)
      VALUES (${makeTicketCode()}, ${name}, ${guests})
      ON CONFLICT (ticket_code) DO NOTHING
      RETURNING ticket_code, name, guests
    `;
    // No row means the code was already taken, so try another one.
    if (rows[0]) return { ticketCode: rows[0].ticket_code, name: rows[0].name, guests: rows[0].guests };
  }
  throw new Error('Could not find an unused ticket code.');
}
