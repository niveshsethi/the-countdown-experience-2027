import { NextResponse } from 'next/server';
import { MAX_GUESTS, MAX_NAME_LENGTH, parseBooking, saveBooking } from '@/lib/tickets';

// Next.js route handlers are deployed as Netlify Functions.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const details = parseBooking(body);
  if (!details) {
    return NextResponse.json({ error: `Enter your name (up to ${MAX_NAME_LENGTH} characters) and choose between 1 and ${MAX_GUESTS} people.` }, { status: 400 });
  }

  try {
    const booking = await saveBooking(details);
    return NextResponse.json({ ok: true, ...booking }, { status: 201 });
  } catch (error) {
    // The driver wraps the underlying database error in `cause`.
    const reason = error instanceof Error && error.cause ? error.cause : error;
    console.error('Ticket save failed:', reason instanceof Error ? reason.message || reason.name : reason);
    return NextResponse.json({ error: 'We could not save your booking. Please try again.' }, { status: 500 });
  }
}
