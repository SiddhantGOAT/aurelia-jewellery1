import { useState, useEffect, useRef, type ReactNode } from 'react';
import {
  motion, AnimatePresence,
  useScroll, useTransform, useSpring, useInView, useMotionValue, animate,
} from 'framer-motion';

/* ─────────────────────────── ASSETS ─────────────────────────── */
const P = {
  hero:    '/images/hero-main.jpg',
  rings:   '/images/collection-rings.jpg',
  ear:     '/images/collection-earrings.jpg',
  model:   '/images/editorial-model.jpg',
  diamond: '/images/diamond-closeup.jpg',
  hands:   '/images/atelier-hands.jpg',
  craft:   'https://images.pexels.com/photos/40751962/pexels-photo-40751962.jpeg?auto=compress&cs=tinysrgb&w=1200',
  necklace:'https://images.pexels.com/photos/27357178/pexels-photo-27357178.jpeg?auto=compress&cs=tinysrgb&w=900',
  bracelet:'https://images.pexels.com/photos/40523377/pexels-photo-40523377.jpeg?auto=compress&cs=tinysrgb&w=900',
  mFull:   'https://images.pexels.com/photos/20838859/pexels-photo-20838859.jpeg?auto=compress&cs=tinysrgb&w=900',
  mJewel:  'https://images.pexels.com/photos/20838862/pexels-photo-20838862.jpeg?auto=compress&cs=tinysrgb&w=900',
  mDark:   'https://images.pexels.com/photos/9085671/pexels-photo-9085671.jpeg?auto=compress&cs=tinysrgb&w=900',
  ringBox: 'https://images.pexels.com/photos/19525067/pexels-photo-19525067.jpeg?auto=compress&cs=tinysrgb&w=900',
  ringDark:'https://images.pexels.com/photos/17068457/pexels-photo-17068457.jpeg?auto=compress&cs=tinysrgb&w=900',
  earGold: 'https://images.pexels.com/photos/6689396/pexels-photo-6689396.jpeg?auto=compress&cs=tinysrgb&w=900',
  bGift:   'https://images.pexels.com/photos/34399115/pexels-photo-34399115.jpeg?auto=compress&cs=tinysrgb&w=900',
  watch:   'https://images.pexels.com/photos/39640394/pexels-photo-39640394.jpeg?auto=compress&cs=tinysrgb&w=900',
  pendant: 'https://images.pexels.com/photos/13292930/pexels-photo-13292930.jpeg?auto=compress&cs=tinysrgb&w=900',
  gemstone:'https://images.pexels.com/photos/955525/pexels-photo-955525.jpeg?auto=compress&cs=tinysrgb&w=900',
};

const E = [0.16, 1, 0.3, 1] as const;

/* ─────────────────────────── HELPERS ─────────────────────────── */
function Up({ children, d = 0, y = 60, cls = '', once = true, style }: {
  children: ReactNode; d?: number; y?: number; cls?: string; once?: boolean; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const v = useInView(ref, { once, margin: '-80px' });
  return (
    <motion.div ref={ref} className={cls} style={style}
      initial={{ opacity: 0, y }} animate={v ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.0, delay: d, ease: E }}>
      {children}
    </motion.div>
  );
}

function Slide({ children, d = 0, cls = '' }:
  { children: ReactNode; d?: number; cls?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const v = useInView(ref, { once: true, margin: '-50px' });
  return (
    <span ref={ref} className="mask">
      <motion.span className={`block ${cls}`}
        initial={{ y: '110%', rotate: 2 }} animate={v ? { y: '0%', rotate: 0 } : {}}
        transition={{ duration: 1.1, delay: d, ease: E }}>
        {children}
      </motion.span>
    </span>
  );
}

/* ── 3D Tilt Card ── */
function Tilt3D({ children, cls = '', intensity = 12, style: st }: {
  children: ReactNode; cls?: string; intensity?: number; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 200, damping: 20 });
  const springY = useSpring(rotateY, { stiffness: 200, damping: 20 });

  const handleMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * intensity);
    rotateX.set(-py * intensity);
  };
  const handleLeave = () => { rotateX.set(0); rotateY.set(0); };

  return (
    <div className={`perspective ${cls}`} style={st}>
      <motion.div ref={ref}
        onMouseMove={handleMove} onMouseLeave={handleLeave}
        style={{ rotateX: springX, rotateY: springY, transformStyle: 'preserve-3d' }}
        className="tilt-card">
        {children}
      </motion.div>
    </div>
  );
}

function Gem({ s = 16, c = '#C8A96E', op = 1, cls = '' }: { s?: number; c?: string; op?: number; cls?: string }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.1" style={{ opacity: op, flexShrink: 0 }} className={cls}>
      <path d="M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0z" />
    </svg>
  );
}

/* ── Animated counter ── */
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const val = useMotionValue(0);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const ctrl = animate(val, to, { duration: 2.2, ease: 'easeOut' });
    const unsub = val.on('change', (v) => { if (ref.current) ref.current.textContent = Math.round(v) + suffix; });
    return () => { ctrl.stop(); unsub(); };
  }, [inView, to, suffix, val]);
  return <span ref={ref}>0{suffix}</span>;
}

/* ─────────────────────────── CURSOR ─────────────────────────── */
function Cursor() {
  const [on, setOn] = useState(false);
  const [big, setBig] = useState(false);
  const cx = useSpring(0, { stiffness: 600, damping: 40 });
  const cy = useSpring(0, { stiffness: 600, damping: 40 });
  const rx = useSpring(0, { stiffness: 180, damping: 22 });
  const ry = useSpring(0, { stiffness: 180, damping: 22 });

  useEffect(() => {
    if (window.innerWidth < 1024) return;
    setOn(true);
    const mv = (e: MouseEvent) => { cx.set(e.clientX); cy.set(e.clientY); rx.set(e.clientX); ry.set(e.clientY); };
    const hs = () => setBig(true); const he = () => setBig(false);
    window.addEventListener('mousemove', mv);
    const els = document.querySelectorAll('a,button,[data-hover]');
    els.forEach(el => { el.addEventListener('mouseenter', hs); el.addEventListener('mouseleave', he); });
    return () => {
      window.removeEventListener('mousemove', mv);
      els.forEach(el => { el.removeEventListener('mouseenter', hs); el.removeEventListener('mouseleave', he); });
    };
  }, [cx, cy, rx, ry]);

  if (!on) return null;
  return (
    <>
      <motion.div className="fixed z-[200] pointer-events-none hidden lg:block" style={{ width: 7, height: 7, borderRadius: 99, background: '#C8A96E', top: 0, left: 0, x: cx, y: cy, translateX: '-50%', translateY: '-50%' }} />
      <motion.div className="fixed z-[199] pointer-events-none hidden lg:block" style={{ top: 0, left: 0, x: rx, y: ry, translateX: '-50%', translateY: '-50%', borderRadius: 99, border: '1px solid rgba(200,169,110,.5)' }}
        animate={{ width: big ? 56 : 36, height: big ? 56 : 36 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }} />
    </>
  );
}

/* ─────────────────────────── PRELOADER ─────────────────────────── */
function Preloader({ done }: { done: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const t = Math.min((now - start) / 2400, 1);
      setN(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setTimeout(done, 300);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done]);

  return (
    <motion.div exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.9, ease: E }}
      className="fixed inset-0 z-[300] flex flex-col items-center justify-center"
      style={{ background: '#160E08', clipPath: 'inset(0 0 0% 0)' }}>
      {/* animated 3D diamond */}
      <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 1.4, ease: E }}
        className="diamond-3d">
        <Gem s={36} c="#C8A96E" />
      </motion.div>
      <motion.div className="serif text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5 }}
        style={{ fontSize: 'clamp(2.5rem,6vw,5rem)', color: '#F9F6F0', letterSpacing: '.15em', marginTop: '1.2rem', fontWeight: 300 }}>
        LUMIÈRE
      </motion.div>
      <div style={{ fontSize: '.52rem', letterSpacing: '.45em', textTransform: 'uppercase', color: 'rgba(200,169,110,.45)', marginTop: '.8rem' }}>
        Haute Joaillerie
      </div>
      {/* progress */}
      <div style={{ position: 'absolute', bottom: '4rem', left: '10vw', right: '10vw' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.5rem' }}>
          <span style={{ fontSize: '.48rem', letterSpacing: '.35em', color: 'rgba(200,169,110,.3)', textTransform: 'uppercase' }}>Loading</span>
          <span className="serif" style={{ fontSize: '.75rem', color: 'rgba(200,169,110,.5)' }}>{n}%</span>
        </div>
        <div style={{ height: 1, background: 'rgba(200,169,110,.1)', overflow: 'hidden', borderRadius: 99 }}>
          <motion.div style={{ height: '100%', background: 'linear-gradient(90deg,#C8A96E,#DDBF87)', width: `${n}%` }} />
        </div>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────── NAVBAR ─────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 70);
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  return (
    <>
      <motion.nav initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .2, duration: .9, ease: E }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${scrolled ? 'glass shadow-sm' : ''}`}
        style={{ padding: scrolled ? '.7rem 0' : '1.1rem 0' }}>
        <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 clamp(1.2rem,3.5vw,4.5rem)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* left */}
          <div className="hidden lg:flex items-center" style={{ gap: 'clamp(1.4rem,2.2vw,2.4rem)' }}>
            {['Collections','Atelier','Bespoke','Bridal','Journal'].map(l => (
              <a key={l} href="#" className="ul-hover" style={{ fontSize: '.66rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--color-mocha)', textDecoration: 'none', fontWeight: 400 }}>{l}</a>
            ))}
          </div>
          {/* logo */}
          <a href="/" className="serif flex items-center gap-2.5" style={{ fontSize: 'clamp(1.3rem,2vw,1.65rem)', letterSpacing: '.14em', color: 'var(--color-night)', textDecoration: 'none', fontWeight: 400 }}>
            <Gem s={18} />
            LUMIÈRE
          </a>
          {/* right */}
          <div className="flex items-center" style={{ gap: 'clamp(.9rem,1.4vw,1.4rem)' }}>
            {/* search */}
            <button className="hidden md:block" style={{ color: 'var(--color-mocha)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </button>
            {/* heart */}
            <button className="hidden md:block" style={{ color: 'var(--color-mocha)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </button>
            {/* bag */}
            <button className="relative" style={{ color: 'var(--color-mocha)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center" style={{ background: '#C8A96E', color: '#fff', fontSize: '.5rem', fontWeight: 700 }}>3</span>
            </button>
            {/* hamburger */}
            <button className="lg:hidden" onClick={() => setOpen(true)} style={{ color: 'var(--color-mocha)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
            </button>
          </div>
        </div>
      </motion.nav>

      {/* mobile */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[200] flex flex-col"
            initial={{ clipPath: 'circle(0% at 95% 3%)' }} animate={{ clipPath: 'circle(150% at 95% 3%)' }}
            exit={{ clipPath: 'circle(0% at 95% 3%)' }} transition={{ duration: .8, ease: E }}
            style={{ background: '#160E08' }}>
            <div style={{ padding: '1.4rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setOpen(false)} style={{ color: 'rgba(249,246,240,.5)' }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center" style={{ gap: '1.4rem' }}>
              {['Collections','Atelier','Bespoke','Bridal','Journal','Contact'].map((l, i) => (
                <motion.a key={l} href="#" initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: .08 + i * .07, ease: E }} onClick={() => setOpen(false)}
                  className="serif" style={{ fontSize: 'clamp(2rem,5.5vw,3.6rem)', color: 'rgba(249,246,240,.75)', textDecoration: 'none', fontStyle: 'italic', fontWeight: 300 }}>
                  {l}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ─────────────────────────── HERO ─────────────────────────── */
function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgY   = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-15%']);
  const imgOp = useTransform(scrollYProgress, [0, .7], [1, 0]);

  return (
    <section ref={ref} style={{ position: 'relative', minHeight: '100svh', overflow: 'hidden' }}>
      {/* full-bleed hero image */}
      <motion.div style={{ position: 'absolute', inset: 0, y: bgY, opacity: imgOp }}>
        <img src={P.mDark} alt="" className="w-full h-full object-cover" style={{ transform: 'scale(1.12)' }} />
        {/* multi-layer overlay for readability */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(22,14,8,.88) 0%, rgba(22,14,8,.6) 50%, rgba(22,14,8,.35) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(22,14,8,.9) 0%, transparent 50%)' }} />
      </motion.div>

      {/* floating particle dots */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {[...Array(18)].map((_, i) => (
          <motion.div key={i}
            style={{ position: 'absolute', borderRadius: 99, background: 'rgba(200,169,110,.35)',
              width: Math.random() * 3 + 1, height: Math.random() * 3 + 1,
              left: `${10 + Math.random() * 80}%`, top: `${10 + Math.random() * 80}%` }}
            animate={{ y: [0, -(180 + Math.random() * 100)], opacity: [0, .9, 0] }}
            transition={{ duration: 4 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 8, ease: 'easeOut' }} />
        ))}
      </div>

      {/* content */}
      <motion.div style={{ y: textY, position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: 1440, margin: '0 auto', padding: 'clamp(7rem,14vw,10rem) clamp(1.4rem,3.5vw,4.5rem) clamp(5rem,10vw,7rem)' }}>
          <div style={{ maxWidth: 820 }}>
            {/* eyebrow */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .9, duration: .9 }}
              style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 'clamp(1.5rem,3vw,2.2rem)' }}>
              <span style={{ width: 44, height: 1, background: '#C8A96E', opacity: .6, flexShrink: 0 }} />
              <span style={{ fontSize: '.58rem', letterSpacing: '.42em', textTransform: 'uppercase', color: 'rgba(200,169,110,.75)', fontWeight: 500 }}>Haute Joaillerie · Maison Lumière · Est. 1847</span>
            </motion.div>

            {/* headline */}
            <Slide d={.35} cls="serif" >
              <span className="hero-3d-text" style={{ fontSize: 'clamp(3.5rem,8.5vw,8.5rem)', lineHeight: .88, color: '#F9F6F0', fontWeight: 400, display: 'block' }}>Designed</span>
            </Slide>
            <Slide d={.48} cls="serif">
              <span className="hero-3d-text" style={{ fontSize: 'clamp(3.5rem,8.5vw,8.5rem)', lineHeight: .88, fontWeight: 300, fontStyle: 'italic', display: 'block' }}>
                <span className="gold-text-bright">to be</span>
              </span>
            </Slide>
            <Slide d={.6} cls="serif">
              <span className="hero-3d-text" style={{ fontSize: 'clamp(3.5rem,8.5vw,8.5rem)', lineHeight: .88, color: '#F9F6F0', fontWeight: 400, display: 'block' }}>Remembered.</span>
            </Slide>

            {/* sub */}
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: .9 }}
              style={{ marginTop: 'clamp(1.4rem,3vw,2.2rem)', maxWidth: 480, fontSize: 'clamp(.85rem,1.4vw,1rem)', lineHeight: 1.9, color: 'rgba(249,246,240,.45)', fontWeight: 300 }}>
              A Parisian maison where centuries of mastery meet the rarest stones on Earth. Every piece, a love letter — to the person you are becoming.
            </motion.p>

            {/* CTAs */}
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.65 }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: 'clamp(2rem,4vw,2.8rem)' }}>
              <a href="#collections" className="btn btn-gold" style={{ padding: '.95rem 2.5rem', background: '#C8A96E', color: '#160E08', fontSize: '.63rem', letterSpacing: '.24em', textTransform: 'uppercase', fontWeight: 700, textDecoration: 'none', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                Explore Collection
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </a>
              <a href="#atelier" className="btn btn-ivory" style={{ padding: '.95rem 2.5rem', border: '1px solid rgba(200,169,110,.3)', color: 'rgba(249,246,240,.75)', fontSize: '.63rem', letterSpacing: '.24em', textTransform: 'uppercase', fontWeight: 400, textDecoration: 'none', borderRadius: 999 }}>
                Our Atelier
              </a>
            </motion.div>

            {/* trust pills */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '.6rem', marginTop: '2rem' }}>
              {['GIA Certified','Ethically Sourced','Free Shipping','Lifetime Warranty'].map(t => (
                <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '.32rem .85rem', borderRadius: 999, border: '1px solid rgba(200,169,110,.14)', background: 'rgba(200,169,110,.06)' }}>
                  <Gem s={8} op={.6} />
                  <span style={{ fontSize: '.52rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'rgba(200,169,110,.65)', fontWeight: 400 }}>{t}</span>
                </span>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* scroll cue */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }}
        style={{ position: 'absolute', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', textAlign: 'center', zIndex: 10 }}>
        <span style={{ fontSize: '.48rem', letterSpacing: '.4em', textTransform: 'uppercase', color: 'rgba(249,246,240,.25)', display: 'block', marginBottom: '.5rem' }}>Scroll</span>
        <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }}
          style={{ width: 1, height: 40, background: 'linear-gradient(to bottom,#C8A96E,transparent)', margin: '0 auto' }} />
      </motion.div>
    </section>
  );
}

/* ─────────────────────────── MARQUEE ─────────────────────────── */
function Marquee() {
  const items = ['Ethically Sourced','GIA Certified Stones','Handcrafted in Paris','1,500+ Hours per Piece','Lifetime Care Programme','Free Worldwide Delivery','Private Appointments','Bespoke Design'];
  return (
    <div style={{ padding: '1.1rem 0', borderTop: '1px solid var(--color-parch)', borderBottom: '1px solid var(--color-parch)', overflow: 'hidden' }}>
      <div className="mq">
        {[...items,...items,...items].map((t,i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', whiteSpace: 'nowrap' }}>
            <Gem s={8} op={.4} />
            <span style={{ fontSize: '.58rem', letterSpacing: '.28em', textTransform: 'uppercase', color: 'var(--color-warm)', fontWeight: 300 }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── FEATURED IN ─────────────────────────── */
function Press() {
  return (
    <Up>
      <div style={{ padding: 'clamp(2.5rem,4vw,3.5rem) clamp(1.4rem,3.5vw,4.5rem)', borderBottom: '1px solid var(--color-parch)', maxWidth: 1440, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontSize: '.5rem', letterSpacing: '.4em', textTransform: 'uppercase', color: 'var(--color-warm)', marginBottom: '1.6rem' }}>As featured in</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 'clamp(1.8rem,4vw,4.5rem)' }}>
          {['VOGUE','HARPER\'S BAZAAR','ELLE','TATLER','TOWN & COUNTRY','ROBB REPORT'].map(b => (
            <span key={b} className="serif" style={{ fontSize: 'clamp(.85rem,1.5vw,1.25rem)', letterSpacing: '.12em', color: 'var(--color-umber)', opacity: .22, transition: 'opacity .5s', cursor: 'default', fontWeight: 400 }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '.65')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '.22')}>{b}</span>
          ))}
        </div>
      </div>
    </Up>
  );
}

/* ─────────────────────────── COLLECTIONS ─────────────────────────── */
const COLLS = [
  { name: 'Éternité',  sub: 'Rings',      img: P.rings,    price: 'From €4,200', big: true },
  { name: 'Céleste',   sub: 'Necklaces',  img: P.necklace, price: 'From €3,800', big: false },
  { name: 'Aurore',    sub: 'Earrings',   img: P.ear,      price: 'From €2,600', big: false },
  { name: 'Opulence',  sub: 'Bracelets',  img: P.bracelet, price: 'From €5,100', big: false },
];

function Collections() {
  return (
    <section id="collections" style={{ padding: 'clamp(6rem,11vw,10rem) 0' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 clamp(1.4rem,3.5vw,4.5rem)' }}>
        {/* header */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1.5rem', marginBottom: 'clamp(2.5rem,5vw,4.5rem)' }}>
          <div>
            <Up><span style={{ fontSize: '.58rem', letterSpacing: '.42em', textTransform: 'uppercase', color: '#C8A96E', display: 'block', marginBottom: '1rem' }}>The Collections</span></Up>
            <Slide cls="serif"><span style={{ fontSize: 'clamp(2.6rem,5.5vw,5rem)', lineHeight: .95, color: 'var(--color-night)', display: 'block' }}>Curated for</span></Slide>
            <Slide d={.08} cls="serif"><span className="gold-text" style={{ fontSize: 'clamp(2.6rem,5.5vw,5rem)', lineHeight: .95, fontStyle: 'italic', fontWeight: 300, display: 'block' }}>Eternity</span></Slide>
          </div>
          <Up d={.2}><p style={{ maxWidth: 380, fontSize: '.87rem', lineHeight: 1.85, color: 'var(--color-mocha)', fontWeight: 300 }}>From sculptural engagement rings to skin-close necklaces — every collection is a chapter in a longer love story.</p></Up>
        </div>

        {/* bento grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gridTemplateRows: 'auto', gap: 'clamp(.8rem,1.2vw,1.2rem)' }}>
          {/* large card */}
          <Up cls="col-span-12 md:col-span-7" style={{ gridRow: 'span 2' }}>
            <Tilt3D intensity={6}><div className="group zoom" style={{ borderRadius: 20, overflow: 'hidden', aspectRatio: '7/8', cursor: 'pointer', position: 'relative' }}>
              <img src={COLLS[0].img} alt={COLLS[0].name} className="w-full h-full object-cover" />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(22,14,8,.72) 0%, rgba(22,14,8,.1) 55%, transparent 100%)' }} />
              <div style={{ position: 'absolute', top: 20, right: 20, opacity: 0, transition: 'opacity .5s, transform .5s', transform: 'translateY(8px)' }} className="group-hover-price-tag">
                <span className="card-soft" style={{ padding: '.4rem .9rem', borderRadius: 99, fontSize: '.58rem', letterSpacing: '.14em', color: 'var(--color-umber)', display: 'block' }}>{COLLS[0].price}</span>
              </div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 'clamp(1.2rem,2.5vw,2rem)' }}>
                <span style={{ fontSize: '.52rem', letterSpacing: '.32em', textTransform: 'uppercase', color: '#C8A96E', display: 'block', marginBottom: 6 }}>{COLLS[0].sub}</span>
                <h3 className="serif" style={{ fontSize: 'clamp(1.8rem,3vw,2.8rem)', color: '#fff', fontStyle: 'italic' }}>{COLLS[0].name}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, opacity: 0, transition: 'opacity .5s, transform .5s', transform: 'translateY(6px)' }} className="coll-cta">
                  <span style={{ fontSize: '.54rem', letterSpacing: '.25em', textTransform: 'uppercase', color: '#C8A96E', fontWeight: 500 }}>Discover</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#C8A96E" strokeWidth="1.5"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </div>
              </div>
            </div></Tilt3D>
          </Up>
          {/* 3 small cards */}
          {COLLS.slice(1).map((c, i) => (
            <Up key={c.name} d={i * .1} cls="col-span-12 sm:col-span-6 md:col-span-5">
              <Tilt3D intensity={10}><div className="group zoom" style={{ borderRadius: 18, overflow: 'hidden', aspectRatio: '5/4', cursor: 'pointer', position: 'relative' }}>
                <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(22,14,8,.65), transparent 55%)' }} />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 'clamp(1rem,2vw,1.4rem)' }}>
                  <span style={{ fontSize: '.5rem', letterSpacing: '.3em', textTransform: 'uppercase', color: '#C8A96E', display: 'block', marginBottom: 4 }}>{c.sub}</span>
                  <h3 className="serif" style={{ fontSize: 'clamp(1.3rem,2vw,1.7rem)', color: '#fff', fontStyle: 'italic' }}>{c.name}</h3>
                </div>
              </div></Tilt3D>
            </Up>
          ))}
        </div>
      </div>
      <style>{`.group:hover .group-hover-price-tag,.group:hover .coll-cta{opacity:1!important;transform:none!important}`}</style>
    </section>
  );
}

/* ─────────────────────────── HORIZONTAL PRODUCTS ─────────────────────────── */
const PRODUCTS = [
  { name: 'Soleil Éternel',      cat: 'Engagement Ring', price: '€12,400', img: P.ringBox, badge: 'Exclusive' },
  { name: 'Cascade de Lumière',  cat: 'Diamond Necklace',price: '€8,900',  img: P.pendant, badge: 'New' },
  { name: "Pétales d'Or",        cat: 'Drop Earrings',   price: '€6,200',  img: P.earGold, badge: null },
  { name: 'Rêve Doré',           cat: 'Tennis Bracelet', price: '€15,800', img: P.bGift,   badge: 'Limited' },
  { name: 'Étoile Filante',      cat: 'Fine Timepiece',  price: '€28,500', img: P.watch,   badge: 'Haute' },
  { name: 'Velours Céleste',     cat: 'Statement Ring',  price: '€9,700',  img: P.ringDark,badge: null },
];

function Products() {
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start','end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-62%']);

  return (
    <section ref={wrap} style={{ height: '280vh', background: 'var(--color-night)' }}>
      <div className="sticky top-0 h-screen overflow-hidden" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {/* header */}
        <div style={{ maxWidth: 1440, margin: '0 auto', width: '100%', padding: '0 clamp(1.4rem,3.5vw,4.5rem) clamp(1.8rem,3vw,2.5rem)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <span style={{ fontSize: '.58rem', letterSpacing: '.42em', textTransform: 'uppercase', color: 'rgba(200,169,110,.5)', display: 'block', marginBottom: '.6rem' }}>New Arrivals · 2026</span>
              <h2 className="serif" style={{ fontSize: 'clamp(2rem,4.5vw,4rem)', color: 'var(--color-ivory)', fontWeight: 400 }}>
                Pièces <span className="gold-text" style={{ fontStyle: 'italic', fontWeight: 300 }}>d'Exception</span>
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 32, height: 1, background: 'rgba(200,169,110,.3)' }} />
              <span style={{ fontSize: '.62rem', color: 'rgba(249,246,240,.28)', fontWeight: 300 }}>Scroll to explore the collection →</span>
            </div>
          </div>
        </div>

        {/* track */}
        <motion.div style={{ x, display: 'flex', gap: 'clamp(.9rem,1.5vw,1.5rem)', paddingLeft: 'clamp(1.4rem,3.5vw,4.5rem)', paddingRight: '15vw' }}>
          {PRODUCTS.map((p) => (
            <Tilt3D key={p.name} intensity={8} cls="flex-shrink-0" style={{ width: 'clamp(240px,20vw,320px)' }}>
            <div className="group" style={{ cursor: 'pointer' }}>
              <div className="zoom" style={{ borderRadius: 16, overflow: 'hidden', aspectRatio: '3/4', background: '#2a1e16', position: 'relative' }}>
                <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                {p.badge && (
                  <div style={{ position: 'absolute', top: 12, left: 12, background: '#C8A96E', padding: '.28rem .75rem', borderRadius: 999 }}>
                    <span style={{ fontSize: '.48rem', letterSpacing: '.2em', textTransform: 'uppercase', fontWeight: 700, color: '#160E08' }}>{p.badge}</span>
                  </div>
                )}
                {/* hover overlay */}
                <div className="prod-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(22,14,8,.3)', opacity: 0, transition: 'opacity .5s' }} />
                {/* heart */}
                <div className="prod-heart" style={{ position: 'absolute', top: 12, right: 12, opacity: 0, transform: 'translateX(40px)', transition: 'all .45s' }}>
                  <button style={{ width: 36, height: 36, borderRadius: 999, background: 'rgba(249,246,240,.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-night)" strokeWidth="1.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                  </button>
                </div>
                {/* add to bag */}
                <div className="prod-bag" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, transform: 'translateY(100%)', transition: 'transform .5s cubic-bezier(.16,1,.3,1)' }}>
                  <button className="w-full" style={{ padding: '.95rem', background: '#C8A96E', color: '#160E08', fontSize: '.56rem', letterSpacing: '.24em', textTransform: 'uppercase', fontWeight: 700 }}>Add to Bag</button>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '1rem' }}>
                <div>
                  <span style={{ fontSize: '.48rem', letterSpacing: '.24em', textTransform: 'uppercase', color: 'rgba(200,169,110,.4)', display: 'block', marginBottom: 4 }}>{p.cat}</span>
                  <h3 className="serif prod-name" style={{ fontSize: '1rem', color: 'var(--color-ivory)', transition: 'color .4s' }}>{p.name}</h3>
                </div>
                <span style={{ fontSize: '.78rem', color: 'rgba(249,246,240,.38)', fontWeight: 300, marginTop: 2 }}>{p.price}</span>
              </div>
            </div>
            </Tilt3D>
          ))}
        </motion.div>
      </div>
      <style>{`
        .group:hover .prod-overlay{opacity:1!important}
        .group:hover .prod-heart{opacity:1!important;transform:translateX(0)!important}
        .group:hover .prod-bag{transform:translateY(0)!important}
        .group:hover .prod-name{color:#C8A96E!important}
      `}</style>
    </section>
  );
}

/* ─────────────────────────── BRAND STORY ─────────────────────────── */
function Story() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end','end start'] });
  const iY = useTransform(scrollYProgress, [0, 1], [80, -80]);

  return (
    <section id="story" ref={ref} style={{ padding: 'clamp(6rem,11vw,10rem) 0', overflow: 'hidden' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 clamp(1.4rem,3.5vw,4.5rem)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12,1fr)', gap: 'clamp(1.5rem,3vw,3rem)', alignItems: 'center' }}>
          {/* image side — 7 cols */}
          <motion.div style={{ y: iY, gridColumn: 'span 12' }} className="lg:col-span-7">
            <div style={{ position: 'relative' }}>
              <div className="zoom" style={{ borderRadius: 24, overflow: 'hidden', aspectRatio: '4/3' }}>
                <img src={P.craft} alt="Atelier" className="w-full h-full object-cover" />
              </div>
              {/* floating stat card */}
              <Up d={.3} cls="absolute -bottom-6 md:-bottom-8 right-4 md:right-10">
                <div className="card-soft depth-float" style={{ borderRadius: 18, padding: 'clamp(.9rem,1.8vw,1.4rem) clamp(1.1rem,2vw,1.6rem)', minWidth: 170 }}>
                  <div className="serif gold-text" style={{ fontSize: 'clamp(1.8rem,2.8vw,2.6rem)' }}>1,500<span style={{ fontSize: '.5em' }}>+</span></div>
                  <div style={{ fontSize: '.55rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--color-mocha)', marginTop: 4 }}>Hours per masterpiece</div>
                </div>
              </Up>
              {/* small accent image */}
              <Up d={.5} cls="absolute -top-8 -left-6 hidden lg:block">
                <div className="zoom card-soft" style={{ borderRadius: 16, overflow: 'hidden', padding: 4, width: 110 }}>
                  <img src={P.gemstone} alt="Gemstone" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 13 }} />
                </div>
              </Up>
            </div>
          </motion.div>

          {/* text side — 5 cols */}
          <div style={{ gridColumn: 'span 12' }} className="lg:col-span-5">
            <Up><span style={{ fontSize: '.58rem', letterSpacing: '.42em', textTransform: 'uppercase', color: '#C8A96E', display: 'block', marginBottom: '1.1rem' }}>Our Maison</span></Up>
            <Slide cls="serif"><span style={{ fontSize: 'clamp(2rem,4vw,3.5rem)', lineHeight: 1.1, color: 'var(--color-night)', display: 'block' }}>Where passion</span></Slide>
            <Slide d={.08} cls="serif"><span style={{ fontSize: 'clamp(2rem,4vw,3.5rem)', lineHeight: 1.1, display: 'block' }}>meets <span className="gold-text" style={{ fontStyle: 'italic' }}>precision</span></span></Slide>
            <Up d={.25}><p style={{ marginTop: '1.4rem', fontSize: '.88rem', lineHeight: 1.95, color: 'var(--color-mocha)', fontWeight: 300 }}>For nearly two centuries, Maison Lumière has translated emotion into heirloom objects. Our Place Vendôme atelier is where old-world discipline and obsessive precision fuse to create jewels that feel impossibly personal — and endlessly timeless.</p></Up>

            {/* animated counters */}
            <Up d={.35}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1.1rem', margin: '2.2rem 0', padding: '1.8rem 0', borderTop: '1px solid var(--color-parch)', borderBottom: '1px solid var(--color-parch)' }}>
                {[{ to: 176, suf: '', l: 'Years of Heritage' },{ to: 47, suf: '+', l: 'Master Artisans' },{ to: 12000, suf: '+', l: 'Creations' },{ to: 99, suf: '.9%', l: 'Diamond Purity' }].map(s => (
                  <div key={s.l}>
                    <div className="serif gold-text" style={{ fontSize: 'clamp(1.5rem,2.8vw,2.3rem)' }}><Counter to={s.to} suffix={s.suf} /></div>
                    <div style={{ fontSize: '.52rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--color-warm)', marginTop: 4 }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </Up>
            <Up d={.45}>
              <a href="#atelier" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
                <span style={{ fontSize: '.62rem', letterSpacing: '.24em', textTransform: 'uppercase', color: '#C8A96E', fontWeight: 500 }}>Enter the Atelier</span>
                <span className="cta-line" style={{ width: 34, height: 1, background: '#C8A96E', opacity: .4, transition: 'width .6s' }} />
              </a>
            </Up>
          </div>
        </div>
      </div>
      <style>{`a:hover .cta-line{width:60px!important;opacity:.7!important}`}</style>
    </section>
  );
}

/* ─────────────────────────── DIAMOND PARALLAX BREAK ─────────────────────────── */
function DiamondBreak() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end','end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);

  return (
    <section ref={ref} style={{ position: 'relative', height: '72vh', minHeight: 440, overflow: 'hidden' }}>
      <motion.div style={{ position: 'absolute', inset: 0, y: bgY }}>
        <img src={P.diamond} alt="" className="w-full h-full object-cover" style={{ transform: 'scale(1.3)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(22,14,8,.88) 0%,rgba(22,14,8,.55) 100%)' }} />
      </motion.div>
      <div style={{ position: 'relative', zIndex: 10, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 clamp(1.4rem,5vw,8rem)' }}>
        <div>
          <Up><Gem s={26} cls="mx-auto mb-5" /></Up>
          <Slide cls="serif"><span style={{ fontSize: 'clamp(2rem,5.5vw,5rem)', color: '#F9F6F0', display: 'block', lineHeight: .92 }}>Every diamond</span></Slide>
          <Slide d={.1} cls="serif"><span className="gold-text" style={{ fontSize: 'clamp(2rem,5.5vw,5rem)', fontStyle: 'italic', fontWeight: 300, display: 'block', lineHeight: .92 }}>has a story.</span></Slide>
          <Slide d={.18} cls="serif"><span style={{ fontSize: 'clamp(2rem,5.5vw,5rem)', color: '#F9F6F0', display: 'block', lineHeight: .92 }}>We help you tell it.</span></Slide>
          <Up d={.35}>
            <p style={{ marginTop: '1.6rem', maxWidth: 420, margin: '1.6rem auto 0', fontSize: '.88rem', lineHeight: 1.9, color: 'rgba(249,246,240,.42)', fontWeight: 300 }}>
              From the first spark of an idea to the final glimmer on your skin — guided by passion and uncompromising craft.
            </p>
          </Up>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── ATELIER PROCESS ─────────────────────────── */
function Atelier() {
  const steps = [
    { n:'01', title:'Stone Selection', body:'We begin with character — selecting stones for brilliance, personality, and emotional presence rather than formula alone.', img: P.diamond },
    { n:'02', title:'Sculptural Design', body:'Our designers shape silhouette, balance, and the way each piece moves with the body — with softness and architectural precision.', img: P.hands },
    { n:'03', title:'Hand Finishing',   body:'Every setting, polish, and edge is refined by hand until the piece feels effortless, luminous, and irreversibly yours.', img: P.craft },
  ];
  return (
    <section id="atelier" style={{ padding: 'clamp(6rem,11vw,10rem) 0', background: 'var(--color-parch)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 clamp(1.4rem,3.5vw,4.5rem)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'clamp(3rem,5vw,5rem)' }}>
          <Up><span style={{ fontSize: '.58rem', letterSpacing: '.42em', textTransform: 'uppercase', color: '#C8A96E' }}>Atelier Process</span></Up>
          <Slide d={.08} cls="serif"><span style={{ fontSize: 'clamp(2.5rem,5.5vw,5rem)', lineHeight: .95, color: 'var(--color-night)', display: 'block', marginTop: '.5rem' }}>From rare stone to</span></Slide>
          <Slide d={.14} cls="serif"><span className="gold-text" style={{ fontSize: 'clamp(2.5rem,5.5vw,5rem)', lineHeight: .95, fontStyle: 'italic', fontWeight: 300, display: 'block' }}>heirloom object</span></Slide>
          <Up d={.25}><p style={{ marginTop: '1.2rem', maxWidth: 500, margin: '1.2rem auto 0', fontSize: '.88rem', lineHeight: 1.9, color: 'var(--color-mocha)', fontWeight: 300 }}>Every Lumière piece demands over 1,500 hours of human attention — a labour of love performed in silence, with obsessive dedication.</p></Up>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 'clamp(1rem,1.5vw,1.5rem)' }}>
          {steps.map((s, i) => (
            <Up key={s.n} d={i * .12}>
              <Tilt3D intensity={8}><div className="card-soft group card-3d-lift" style={{ borderRadius: 20, overflow: 'hidden', cursor: 'pointer', height: '100%' }}>
                <div className="zoom" style={{ aspectRatio: '16/9' }}>
                  <img src={s.img} alt={s.title} className="w-full h-full object-cover" />
                </div>
                <div style={{ padding: 'clamp(1.3rem,2.5vw,1.8rem)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '.8rem' }}>
                    <span className="serif gold-text" style={{ fontSize: '1.9rem', lineHeight: 1 }}>{s.n}</span>
                    <Gem s={13} op={.6} />
                  </div>
                  <h3 className="serif" style={{ fontSize: 'clamp(1.3rem,2vw,1.6rem)', color: 'var(--color-night)', marginBottom: '.7rem' }}>{s.title}</h3>
                  <p style={{ fontSize: '.83rem', lineHeight: 1.85, color: 'var(--color-mocha)', fontWeight: 300 }}>{s.body}</p>
                  <div className="gold-line-lt" style={{ marginTop: '1.2rem' }} />
                </div>
              </div></Tilt3D>
            </Up>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── EDITORIAL ─────────────────────────── */
function Editorial() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end','end start'] });
  const y1 = useTransform(scrollYProgress, [0,1], [70,-70]);
  const y2 = useTransform(scrollYProgress, [0,1], [-35,35]);
  const y3 = useTransform(scrollYProgress, [0,1], [50,-50]);

  const imgs = [
    { src: P.model,  col: 5, label: 'Céleste',  cap: 'Golden Hour',       mt: false, tall: true },
    { src: P.mFull,  col: 4, label: 'Featured', cap: 'Radiance',          mt: true,  tall: true },
    { src: P.mJewel, col: 3, label: 'Aurore',   cap: 'Luminary',          mt: false, tall: false },
  ];

  return (
    <section ref={ref} style={{ padding: 'clamp(5rem,9vw,8rem) 0' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 clamp(1.4rem,3.5vw,4.5rem)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1.5rem', marginBottom: 'clamp(2.5rem,4.5vw,4rem)' }}>
          <div>
            <Up><span style={{ fontSize: '.58rem', letterSpacing: '.42em', textTransform: 'uppercase', color: '#C8A96E' }}>Editorial</span></Up>
            <Slide d={.08} cls="serif"><span style={{ fontSize: 'clamp(2.5rem,5.5vw,5rem)', lineHeight: .95, color: 'var(--color-night)', display: 'block', marginTop: '.4rem' }}>Worn like</span></Slide>
            <Slide d={.14} cls="serif"><span className="gold-text" style={{ fontSize: 'clamp(2.5rem,5.5vw,5rem)', lineHeight: .95, fontStyle: 'italic', fontWeight: 300, display: 'block' }}>memory</span></Slide>
          </div>
          <Up d={.2}><p style={{ maxWidth: 320, fontSize: '.86rem', lineHeight: 1.85, color: 'var(--color-mocha)', fontWeight: 300 }}>Our latest lookbook celebrates jewellery as emotional architecture — pieces that hold the shape of a moment.</p></Up>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12,1fr)', gap: 'clamp(.8rem,1.2vw,1.2rem)', alignItems: 'end' }}>
          {[y1,y2,y3].map((yv, i) => (
            <motion.div key={i} style={{ y: yv, gridColumn: `span 12`, borderRadius: 18, overflow: 'hidden', cursor: 'pointer', position: 'relative' }}
              className="zoom group">
              <div style={{ aspectRatio: i===1?'3/4':'2/3', borderRadius:18, overflow:'hidden', marginTop: i===1?'clamp(-3rem,-5vw,-4rem)':0 }}>
                <img src={imgs[i].src} alt="" className="w-full h-full object-cover" style={{ transition:'transform 1.8s cubic-bezier(.16,1,.3,1)',willChange:'transform' }}
                  onMouseEnter={e=>(e.currentTarget.style.transform='scale(1.07)')}
                  onMouseLeave={e=>(e.currentTarget.style.transform='scale(1)')} />
                <div style={{ position:'absolute',inset:0,background:'linear-gradient(to top,rgba(22,14,8,.6),transparent 50%)' }} />
                <div style={{ position:'absolute',bottom:0,left:0,right:0,padding:'clamp(1rem,2vw,1.4rem)' }}>
                  <span style={{ fontSize:'.48rem',letterSpacing:'.3em',textTransform:'uppercase',color:'#C8A96E',display:'block',marginBottom:4 }}>{imgs[i].label}</span>
                  <h3 className="serif" style={{ fontSize:'clamp(1.2rem,2vw,1.65rem)',color:'#fff',fontStyle:'italic' }}>{imgs[i].cap}</h3>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <style>{`
          @media(min-width:768px){
            .ed-col-5{grid-column:span 5}
            .ed-col-4{grid-column:span 4}
            .ed-col-3{grid-column:span 3}
          }
        `}</style>
      </div>
    </section>
  );
}

/* ─────────────────────────── TESTIMONIALS ─────────────────────────── */
const REVIEWS = [
  { q:'The moment I opened the Lumière box, I knew this was more than jewellery — it was art. The light that dances in the stone is unlike anything I have ever seen.', name:'Isabelle Fontaine', city:'Paris, France', init:'IF' },
  { q:'My bespoke necklace is the most exquisite piece I have ever owned. Every detail feels considered and completely personal — as if the artisan could read my mind.', name:'Elena Marchetti', city:'Milan, Italy', init:'EM' },
  { q:'Three generations of women in my family wear Lumière. These are pieces that genuinely transcend time — my grandmother\'s ring still takes my breath away.', name:'Victoria Ashworth', city:'London, England', init:'VA' },
];

function Testimonials() {
  const [cur, setCur] = useState(0);
  useEffect(() => { const t = setInterval(() => setCur(c => (c+1)%REVIEWS.length), 5500); return () => clearInterval(t); }, []);
  return (
    <section style={{ padding:'clamp(6rem,11vw,10rem) 0', background:'var(--color-parch)' }}>
      <div style={{ maxWidth:820, margin:'0 auto', padding:'0 clamp(1.4rem,3.5vw,4.5rem)', textAlign:'center' }}>
        <Up><span style={{ fontSize:'.58rem',letterSpacing:'.42em',textTransform:'uppercase',color:'#C8A96E' }}>Client Stories</span></Up>
        <div className="serif" style={{ fontSize:'clamp(5rem,13vw,9rem)',lineHeight:.55,color:'rgba(90,66,50,.08)',marginTop:'.5rem',pointerEvents:'none',userSelect:'none' }}>"</div>

        <div style={{ minHeight:220,display:'flex',alignItems:'center',justifyContent:'center' }}>
          <AnimatePresence mode="wait">
            <motion.div key={cur} initial={{ opacity:0, y:22 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-22 }} transition={{ duration:.55, ease:E }}>
              <div style={{ display:'flex',justifyContent:'center',gap:3,marginBottom:'1.3rem' }}>
                {[...Array(5)].map((_,i) => <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill="#C8A96E"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>)}
              </div>
              <p className="italic-serif" style={{ fontSize:'clamp(1.2rem,2.5vw,1.8rem)',lineHeight:1.68,color:'var(--color-umber)',fontStyle:'italic',fontWeight:400 }}>{REVIEWS[cur].q}</p>
              <div style={{ width:36,height:1,background:'#C8A96E',margin:'1.5rem auto',opacity:.4 }} />
              <div style={{ display:'flex',alignItems:'center',justifyContent:'center',gap:12 }}>
                <div style={{ width:38,height:38,borderRadius:999,background:'linear-gradient(135deg,#C8A96E,#B87B65)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:'.5rem',fontWeight:700,letterSpacing:'.05em' }}>{REVIEWS[cur].init}</div>
                <div style={{ textAlign:'left' }}>
                  <div style={{ fontSize:'.62rem',letterSpacing:'.2em',textTransform:'uppercase',color:'#C8A96E',fontWeight:500 }}>{REVIEWS[cur].name}</div>
                  <div style={{ fontSize:'.52rem',letterSpacing:'.15em',textTransform:'uppercase',color:'var(--color-warm)',marginTop:3 }}>{REVIEWS[cur].city}</div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div style={{ display:'flex',justifyContent:'center',gap:8,marginTop:'1.5rem' }}>
          {REVIEWS.map((_,i) => (
            <button key={i} onClick={() => setCur(i)} style={{ width:i===cur?28:8,height:3,borderRadius:999,background:i===cur?'#C8A96E':'var(--color-parch)',border:'1px solid rgba(200,169,110,.25)',transition:'all .5s',cursor:'pointer' }} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── CTA ─────────────────────────── */
function CTA() {
  return (
    <section style={{ padding:'clamp(5rem,9vw,8rem) 0' }}>
      <div style={{ maxWidth:1440, margin:'0 auto', padding:'0 clamp(1.4rem,3.5vw,4.5rem)' }}>
        {/* big banner */}
        <Up>
          <div style={{ position:'relative',borderRadius:24,overflow:'hidden',marginBottom:'clamp(1rem,1.5vw,1.5rem)' }}>
            <img src={P.mDark} alt="" style={{ width:'100%',height:'clamp(300px,45vw,520px)',objectFit:'cover',objectPosition:'center 25%',display:'block' }} />
            <div style={{ position:'absolute',inset:0,background:'linear-gradient(to right,rgba(22,14,8,.9) 0%,rgba(22,14,8,.6) 55%,rgba(22,14,8,.35) 100%)' }} />
            <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',padding:'0 clamp(2rem,5vw,5rem)' }}>
              <div style={{ maxWidth:580 }}>
                <span style={{ fontSize:'.58rem',letterSpacing:'.42em',textTransform:'uppercase',color:'rgba(200,169,110,.6)',display:'block',marginBottom:'1.2rem' }}>Private Consultation</span>
                <h2 className="serif" style={{ fontSize:'clamp(2rem,4.5vw,4rem)',color:'#F9F6F0',lineHeight:1.1,marginBottom:'1.2rem' }}>
                  Book your <span className="gold-text" style={{ fontStyle:'italic',fontWeight:300 }}>exclusive</span><br/>Lumière experience
                </h2>
                <p style={{ fontSize:'.88rem',lineHeight:1.85,color:'rgba(249,246,240,.45)',fontWeight:300,marginBottom:'2rem',maxWidth:420 }}>
                  Visit our Place Vendôme atelier for a private viewing with our master gemologists. Paris and London.
                </p>
                <div style={{ display:'flex',flexWrap:'wrap',gap:'.8rem' }}>
                  <button className="btn btn-gold pulse-ring" style={{ padding:'.9rem 2.2rem',background:'#C8A96E',color:'#160E08',fontSize:'.62rem',letterSpacing:'.22em',textTransform:'uppercase',fontWeight:700,borderRadius:999,border:'none',cursor:'pointer' }}>
                    Reserve in Paris
                  </button>
                  <button className="btn btn-ivory" style={{ padding:'.9rem 2.2rem',border:'1px solid rgba(200,169,110,.3)',color:'rgba(249,246,240,.75)',fontSize:'.62rem',letterSpacing:'.22em',textTransform:'uppercase',fontWeight:400,borderRadius:999,background:'transparent',cursor:'pointer' }}>
                    Reserve in London
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Up>

        {/* newsletter */}
        <Up d={.15}>
          <div className="card-soft" style={{ borderRadius:24,padding:'clamp(2rem,4vw,3rem)',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:'2.5rem' }}>
            <div>
              <span style={{ fontSize:'.58rem',letterSpacing:'.42em',textTransform:'uppercase',color:'#C8A96E',display:'block',marginBottom:'1rem' }}>Le Cercle Lumière</span>
              <h3 className="serif" style={{ fontSize:'clamp(1.8rem,3vw,2.8rem)',color:'var(--color-night)',lineHeight:1.15 }}>
                Join our <span className="gold-text" style={{ fontStyle:'italic',fontWeight:300 }}>inner circle</span>
              </h3>
              <p style={{ marginTop:'1rem',fontSize:'.86rem',lineHeight:1.85,color:'var(--color-mocha)',fontWeight:300 }}>
                Receive private collection previews, atelier invitations, and stories from the world of haute joaillerie — before anyone else.
              </p>
            </div>
            <div style={{ display:'flex',flexDirection:'column',justifyContent:'center',gap:'1.1rem' }}>
              <input type="text" placeholder="Full Name" style={{ width:'100%',background:'transparent',borderBottom:'1px solid rgba(200,169,110,.2)',padding:'.8rem 0',fontSize:'.85rem',color:'var(--color-night)',outline:'none',fontFamily:'inherit',transition:'border-color .3s' }}
                onFocus={e=>(e.target.style.borderBottomColor='#C8A96E')} onBlur={e=>(e.target.style.borderBottomColor='rgba(200,169,110,.2)')} />
              <input type="email" placeholder="Email Address" style={{ width:'100%',background:'transparent',borderBottom:'1px solid rgba(200,169,110,.2)',padding:'.8rem 0',fontSize:'.85rem',color:'var(--color-night)',outline:'none',fontFamily:'inherit',transition:'border-color .3s' }}
                onFocus={e=>(e.target.style.borderBottomColor='#C8A96E')} onBlur={e=>(e.target.style.borderBottomColor='rgba(200,169,110,.2)')} />
              <button className="btn btn-dark" style={{ marginTop:'.5rem',padding:'.9rem 2.2rem',background:'var(--color-night)',color:'var(--color-ivory)',fontSize:'.62rem',letterSpacing:'.22em',textTransform:'uppercase',fontWeight:500,borderRadius:999,border:'none',cursor:'pointer',alignSelf:'flex-start' }}>
                Subscribe
              </button>
            </div>
          </div>
        </Up>
      </div>
    </section>
  );
}

/* ─────────────────────────── FOOTER ─────────────────────────── */
function Footer() {
  return (
    <footer style={{ background:'var(--color-night)',color:'var(--color-ivory)' }}>
      {/* watermark */}
      <div style={{ overflow:'hidden',padding:'clamp(3rem,6vw,5rem) 0',borderBottom:'1px solid rgba(200,169,110,.05)',position:'relative' }}>
        <div className="serif" style={{ fontSize:'clamp(4rem,16vw,14rem)',color:'rgba(249,246,240,.025)',lineHeight:1,letterSpacing:'.08em',textAlign:'center',userSelect:'none' }}>LUMIÈRE</div>
        <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none' }}>
          <Gem s={32} op={.06} />
        </div>
      </div>

      <div style={{ maxWidth:1440,margin:'0 auto',padding:'clamp(3rem,5.5vw,5rem) clamp(1.4rem,3.5vw,4.5rem)' }}>
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'clamp(2rem,3vw,3rem)' }}>
          <div style={{ gridColumn:'span 1' }}>
            <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:'1.2rem' }}>
              <Gem s={14} /><span className="serif" style={{ fontSize:'1rem',letterSpacing:'.14em',fontWeight:300 }}>LUMIÈRE</span>
            </div>
            <p style={{ fontSize:'.7rem',lineHeight:2,color:'rgba(249,246,240,.18)',fontWeight:300,maxWidth:240 }}>Founded in 1847 on the principles of excellence, intimacy, and enduring craft. Place Vendôme, Paris.</p>
            <div style={{ display:'flex',gap:10,marginTop:'1.4rem' }}>
              {['Ig','Fb','Pt','Yt'].map(s => (
                <button key={s} style={{ width:34,height:34,borderRadius:999,border:'1px solid rgba(200,169,110,.1)',display:'flex',alignItems:'center',justifyContent:'center',color:'rgba(249,246,240,.18)',fontSize:'.52rem',letterSpacing:'.08em',background:'transparent',cursor:'pointer',transition:'all .4s' }}
                  onMouseEnter={e=>{ e.currentTarget.style.borderColor='#C8A96E';e.currentTarget.style.color='#C8A96E'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.borderColor='rgba(200,169,110,.1)';e.currentTarget.style.color='rgba(249,246,240,.18)'; }}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {[
            { t:'Collections', items:['Rings · Éternité','Necklaces · Céleste','Earrings · Aurore','Bracelets · Opulence','Haute Joaillerie','Bridal'] },
            { t:'Maison',       items:['Our Heritage','Artisans','Atelier','Sustainability','Press','Careers'] },
            { t:'Services',    items:['Bespoke Creations','Private Consultations','Care & Repair','Gift Wrapping','Shipping & Returns','Size Guide'] },
          ].map(col => (
            <div key={col.t}>
              <h4 style={{ fontSize:'.55rem',letterSpacing:'.32em',textTransform:'uppercase',color:'rgba(200,169,110,.45)',fontWeight:500,marginBottom:'1.2rem' }}>{col.t}</h4>
              <ul style={{ listStyle:'none',display:'flex',flexDirection:'column',gap:'.62rem' }}>
                {col.items.map(item => (
                  <li key={item}><a href="#" style={{ fontSize:'.7rem',color:'rgba(249,246,240,.18)',fontWeight:300,textDecoration:'none',transition:'color .4s' }}
                    onMouseEnter={e=>(e.currentTarget.style.color='#C8A96E')}
                    onMouseLeave={e=>(e.currentTarget.style.color='rgba(249,246,240,.18)')}>{item}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div style={{ borderTop:'1px solid rgba(200,169,110,.05)',padding:'1.3rem clamp(1.4rem,3.5vw,4.5rem)' }}>
        <div style={{ maxWidth:1440,margin:'0 auto',display:'flex',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',gap:'1rem' }}>
          <span style={{ fontSize:'.55rem',letterSpacing:'.15em',color:'rgba(249,246,240,.1)' }}>© 2026 MAISON LUMIÈRE · All rights reserved · Crafted with ♦ in Paris</span>
          <div style={{ display:'flex',alignItems:'center',gap:'1.4rem' }}>
            {['Privacy','Terms','Cookies'].map(l => <a key={l} href="#" style={{ fontSize:'.55rem',letterSpacing:'.14em',color:'rgba(249,246,240,.1)',textDecoration:'none',transition:'color .4s' }}
              onMouseEnter={e=>(e.currentTarget.style.color='#C8A96E')} onMouseLeave={e=>(e.currentTarget.style.color='rgba(249,246,240,.1)')}>{l}</a>)}
            <button onClick={() => window.scrollTo({top:0,behavior:'smooth'})}
              style={{ width:34,height:34,border:'1px solid rgba(200,169,110,.1)',display:'flex',alignItems:'center',justifyContent:'center',borderRadius:8,background:'transparent',cursor:'pointer',transition:'all .4s' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor='#C8A96E'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='rgba(200,169,110,.1)'; }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#C8A96E" strokeWidth="1.5"><path d="m18 15-6-6-6 6"/></svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────── APP ─────────────────────────── */
export default function App() {
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness:100, damping:30, restDelta:.001 });

  return (
    <>
      <Cursor />
      <AnimatePresence mode="wait">
        {loading && <Preloader done={() => setLoading(false)} />}
      </AnimatePresence>

      {!loading && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:.7 }}>
          {/* progress bar */}
          <motion.div className="fixed top-0 left-0 right-0 z-[100]"
            style={{ height:2, background:'linear-gradient(to right,#9E7B46,#C8A96E,#DDBF87)', scaleX, transformOrigin:'left' }} />

          <Navbar />
          <Hero />
          <Marquee />
          <Press />
          <Collections />
          <Products />
          <Story />
          <DiamondBreak />
          <Atelier />
          <Editorial />
          <Testimonials />
          <CTA />
          <Footer />
        </motion.div>
      )}
    </>
  );
}
