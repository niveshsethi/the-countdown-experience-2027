import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function makeTicketCode() {
  return `BL-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim().slice(0, 80);
    const guests = Number(body.guests || 1);
    if (!name || !Number.isInteger(guests) || guests < 1 || guests > 20) {
      return NextResponse.json({ error: 'Enter your name and choose between 1 and 20 people.' }, { status: 400 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      return NextResponse.json({ error: 'Ticket booking is not connected yet. Please try again a little later.' }, { status: 503 });
    }

    const ticketCode = makeTicketCode();
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { error } = await supabase.from('tickets').insert({ name, guests, ticket_code: ticketCode });
    if (error) {
      console.error('Ticket save failed:', error.message);
      return NextResponse.json({ error: 'We could not save your booking. Please try again.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, ticketCode, name, guests });
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 400 });
  }
}
