'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, CalendarDays, Check, MapPin, Music2, Sparkles, Ticket, X, Download, PartyPopper, GlassWater, Shirt } from 'lucide-react';
import { event } from '@/lib/event';

type TicketData = { ticketCode: string; name: string; guests: number };
const initial = { name: '', guests: '1' };
function getCountdown() {
  const target = new Date('2027-01-01T00:00:00+05:30').getTime();
  const diff = Math.max(0, target - Date.now());
  return { days: Math.floor(diff / 86400000), hours: Math.floor(diff / 3600000) % 24, minutes: Math.floor(diff / 60000) % 60, seconds: Math.floor(diff / 1000) % 60 };
}
// Shrinks long names so they stay left of the tear-off line.
function fitFontSize(text: string, size: number, maxWidth: number) {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return size;
  context.font = `700 ${size}px Arial`;
  return Math.min(size, Math.floor(size * maxWidth / context.measureText(text).width * 10) / 10);
}
function downloadTicket(ticket: TicketData) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff287d"/><stop offset=".55" stop-color="#ff542f"/><stop offset="1" stop-color="#ffad22"/></linearGradient><pattern id="p" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#fff" opacity=".14"/></pattern></defs>
  <rect width="1200" height="520" rx="34" fill="#100817"/><rect x="0" y="0" width="1200" height="520" rx="34" fill="url(#p)"/><path d="M0 0H1200V18H0Z" fill="url(#g)"/><circle cx="1040" cy="-10" r="260" fill="url(#g)" opacity=".13"/><path d="M890 0V520" stroke="#ffffff" stroke-opacity=".25" stroke-dasharray="8 12" stroke-width="3"/>
  <text x="64" y="104" fill="#fff" font-family="Arial" font-size="32" font-weight="900" letter-spacing="3">THE COUNTDOWN EXPERIENCE</text><text x="66" y="140" fill="#ff9aaa" font-family="Arial" font-size="17" letter-spacing="5">NEW YEAR'S EVE</text>
  <text x="64" y="245" fill="#fff" font-family="Arial" font-size="70" font-weight="900">YOU'RE ON THE LIST.</text><text x="66" y="300" fill="#ffad68" font-family="Arial" font-size="${fitFontSize(ticket.name, 27, 790)}" font-weight="700">${escapeXml(ticket.name)}</text>
  <text x="66" y="370" fill="#cdbdce" font-family="Arial" font-size="20">${event.ticketDate} · ${event.ticketTime}</text><text x="66" y="410" fill="#cdbdce" font-family="Arial" font-size="18">${event.venue}, ${event.address}</text><text x="66" y="470" fill="#ff9aaa" font-family="Arial" font-size="17" letter-spacing="3">DRESS CODE: ${event.dressCode}</text>
  <text x="940" y="145" fill="#ffb45b" font-family="Arial" font-size="18" letter-spacing="4">ADMIT</text><text x="940" y="250" fill="#fff" font-family="Arial" font-size="95" font-weight="900">${ticket.guests}</text><text x="940" y="290" fill="#cdbdce" font-family="Arial" font-size="20">${ticket.guests === 1 ? 'PERSON' : 'PEOPLE'}</text><text x="940" y="385" fill="#ff9aaa" font-family="Arial" font-size="17" letter-spacing="2">TICKET ID</text><text x="940" y="425" fill="#fff" font-family="Arial" font-size="25" font-weight="700">${ticket.ticketCode}</text><text x="940" y="475" fill="#9f91a4" font-family="Arial" font-size="13">NOT A REAL-WORLD PAYMENT TICKET</text></svg>`;
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = `NYE-${ticket.ticketCode}.svg`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function escapeXml(value: string) { return value.replace(/[<>&'\"]/g, c => { if (c === '<') return '&lt;'; if (c === '>') return '&gt;'; if (c === '&') return '&amp;'; if (c === '\'' ) return '&apos;'; return '&quot;'; }); }

const Starburst = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" style={{ display: 'block' }}>
    <line x1="12" y1="1.5" x2="12" y2="22.5" />
    <line x1="1.5" y1="12" x2="22.5" y2="12" />
    <line x1="4.6" y1="4.6" x2="19.4" y2="19.4" />
    <line x1="19.4" y1="4.6" x2="4.6" y2="19.4" />
  </svg>
);

export default function Home() {
  const [count, setCount] = useState(getCountdown());
  const [open, setOpen] = useState(false); const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [ticket, setTicket] = useState<TicketData | null>(null);
  useEffect(() => { const id = setInterval(() => setCount(getCountdown()), 1000); return () => clearInterval(id); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.name, guests: Number(form.guests) }) }).catch(() => null);
      const data = await response?.json().catch(() => null);
      if (!response?.ok || !data?.ticketCode) throw new Error(data?.error || 'We could not confirm your booking. Please try again.');
      setTicket({ ticketCode: data.ticketCode, name: data.name, guests: data.guests });
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  }
  const openBooking = () => { setTicket(null); setError(''); setOpen(true); };

  return <main>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/><div className="firework fw-one"><Starburst/></div><div className="firework fw-two">✺</div><div className="firework fw-three"><Starburst/></div>
    <nav className="nav wrap"><a className="brand" href="#top" aria-label="Home">NYE <span>’27</span></a><div className="nav-links"><a href="#experience">EXPERIENCES</a><a href="#details">THE NIGHT</a><a href="#venue">LOCATION</a></div><button className="nav-cta" onClick={openBooking}>GET TICKETS <Ticket size={15}/></button></nav>

    <section className="hero wrap" id="top">
      <div className="hero-copy"><div className="eyebrow"><span/> NEW YEAR'S EVE <span/></div>
        <motion.div className="hero-title" initial={{opacity:0,y:35}} animate={{opacity:1,y:0}} transition={{duration:.8}}><span>THE</span><strong>COUNTDOWN</strong><strong>EXPERIENCE<span className="period">.</span></strong></motion.div>
        <p className="hero-sub">One night. Zero plans. Maximum bakchodi.<br/>Iss baar resolutions nahi, ridiculous memories banate hain.</p>
        <div className="hero-meta"><span><CalendarDays size={16}/>{event.dateLabel}</span><span><Sparkles size={16}/>{event.timeLabel}</span></div>
        <button className="primary-btn" onClick={openBooking}>GET YOUR TICKET <ArrowUpRight size={18}/></button>
        <div className="scroll-hint"><ArrowDown size={14}/> SCROLL KARO, SCENE DEKHO</div>
      </div>
      <div className="hero-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="sun-disc"><div className="sun-core">’27</div></div><div className="spark spark-a"><Starburst/></div><div className="spark spark-b">✦</div><div className="spark spark-c"><Starburst/></div><div className="art-caption"><span>NO BORING</span><b>GOODBYES.</b></div><div className="art-side">31.12.26 / LET'S GET LOUD</div></div>
      <div className="hero-bottom"><span>31.12.26 — 01.01.27</span><span>GOOD PEOPLE. QUESTIONABLE OUTFITS. EXCELLENT STORIES.</span><span>INDIA · IST</span></div>
    </section>

    <section className="count-section wrap" id="details"><div className="section-kicker">01 / TICK TOCK, PARTY PEOPLE</div><div className="count-head"><h2>THE FINAL<br/><em>COUNTDOWN.</em></h2><p>2026 is almost history.<br/>Let's give it a slightly dramatic farewell.</p></div><div className="timer">{Object.entries(count).map(([label,value])=><div className="time-unit" key={label}><strong>{String(value).padStart(2,'0')}</strong><span>{label.toUpperCase()}</span></div>)}</div></section>

    <section className="experience wrap" id="experience"><div className="section-kicker">02 / WHAT'S THE SCENE?</div><h2>THODA SA <em>CHAOS.</em><br/>BOHOT SAARI <em>MUSTI.</em></h2>
      <div className="experience-grid"><article className="experience-card card-pink"><div className="card-icon"><Music2/></div><span>01 / THE SOUND</span><h3>GAANE BAJENGE.<br/>LOG NACHENGE.</h3><p>Playlist aisi ki pair khud hilne lage. Dance skills optional, confidence compulsory.</p><b className="card-number">01</b></article>
      <article className="experience-card card-orange"><div className="card-icon"><Shirt/></div><span>02 / THE DRESS CODE</span><h3>WRONG OUTFIT.<br/>RIGHT ATTITUDE.</h3><p>Shaadi mein jaana tha? Office presentation? Gym? Wear that. Dress for the wrong occasion.</p><b className="card-number">02</b></article>
      <article className="experience-card card-purple"><div className="card-icon"><PartyPopper/></div><span>03 / THE MIDNIGHT</span><h3>COUNTDOWN.<br/>CONFETTI. CHAOS.</h3><p>Ek naya saal, questionable dance moves aur stories jo group chat se bahar nahi jaani chahiye.</p><b className="card-number">03</b></article></div>
    </section>

    <section className="dress-callout wrap"><div className="dress-icon"><Shirt size={32}/></div><div><div className="section-kicker">THE ONLY RULE THAT MATTERS</div><h2>DRESS FOR THE<br/><em>WRONG OCCASION.</em></h2><p>Overdress. Underdress. Confuse the neighbours. Bas boring mat aana.</p></div><div className="dress-sticker">NO<br/>DRESS<br/>SENSE ✦</div></section>

    <section className="venue wrap" id="venue"><div className="venue-left"><div className="section-kicker">03 / PIN THE LOCATION</div><h2>YOU BRING<br/>THE <em>ENERGY.</em></h2><p className="venue-note">Entry with your downloaded ticket. Leave your weekday personality at home.</p><button className="primary-btn" onClick={openBooking}>CLAIM YOUR TICKET <Ticket size={18}/></button></div>
      <div className="venue-card"><div className="venue-glow"/><div className="venue-top"><span>THE GATHERING</span><span>NYE · 2026</span></div><div className="venue-details"><div><MapPin/><span>THE ADDRESS</span><b>{event.venue}</b><small>{event.address}</small></div><div><CalendarDays/><span>THE TIMING</span><b>8:30 PM ONWARDS</b><small>Till whenever you're up. No early-goodnight energy.</small></div></div><div className="venue-stamp">’27</div><div className="venue-bottom">DRESS FOR THE WRONG OCCASION <span>✦</span></div></div>
    </section>

    <section className="final-cta"><div className="final-inner"><div className="section-kicker">YOUR COUCH WILL BE THERE TOMORROW</div><h2>DON'T BE THE<br/><em>“NEXT TIME” PERSON.</em></h2><button className="light-btn" onClick={openBooking}>GET YOUR TICKET <ArrowUpRight size={18}/></button><p>Bring your gang. Bring your weirdest outfit. Bring the vibe.</p></div><div className="footer-orb">2027</div></section>
    <footer className="footer wrap"><a className="brand" href="#top" aria-label="Home">NYE <span>’27</span></a><span>THE COUNTDOWN EXPERIENCE · MADE FOR A GOOD TIME.</span><span>31 DECEMBER 2026</span></footer>

    {open && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><motion.div className="rsvp-modal" initial={{opacity:0,y:24,scale:.97}} animate={{opacity:1,y:0,scale:1}}><button className="modal-close" onClick={()=>setOpen(false)} aria-label="Close"><X/></button>{ticket ? <div className="success-state"><div className="success-icon"><Check/></div><div className="section-kicker">BOOKING CONFIRMED · {ticket.ticketCode}</div><h2>YOU'RE<br/><em>ON THE LIST!</em></h2><p>{ticket.name}, your crew of {ticket.guests} {ticket.guests===1?'person':'people'} is officially on the guest list. Ticket download karo and entry pe dikha dena.</p><div className="mini-ticket"><div><b>NYE ’27</b><span>THE COUNTDOWN EXPERIENCE</span></div><strong>×{ticket.guests}</strong><small>{ticket.ticketCode}</small></div><button className="primary-btn download-btn" onClick={()=>downloadTicket(ticket)}><Download size={18}/> DOWNLOAD YOUR TICKET</button><button className="whatsapp-link" onClick={()=>window.open(`https://wa.me/${event.whatsappNumber}?text=${encodeURIComponent(`Hey! My ticket is booked. Name: ${ticket.name} | People: ${ticket.guests} | Ticket: ${ticket.ticketCode}`)}`,'_blank','noopener,noreferrer')}>SEND DETAILS ON WHATSAPP <ArrowUpRight size={15}/></button></div> : <><div className="section-kicker">GUEST LIST ACCESS</div><h2>GET IN.<br/><em>GET LOUD.</em></h2><p className="modal-intro">Apna naam aur gang size batao. Ticket hum bana denge. ✦</p><form onSubmit={submit}><label>YOUR NAME<input required maxLength={80} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Naam toh batao, superstar"/></label><label>HOW MANY PEOPLE IN YOUR GANG?<select value={form.guests} onChange={e=>setForm({...form,guests:e.target.value})}>{Array.from({length:20},(_,i)=><option key={i+1} value={i+1}>{i+1} {i===0?'person':'people'}</option>)}</select></label>{error && <p className="form-error">{error}</p>}<button className="primary-btn submit-btn" disabled={busy}>{busy?'MAKING YOUR TICKET…':'GENERATE MY TICKET'} <Ticket size={18}/></button><small className="privacy-note">Your name and group size will be saved for the host's guest list.</small></form></>}</motion.div></div>}
  </main>;
}
