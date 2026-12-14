import React, { useEffect, useState } from 'react';
import './index.css';

const API_BASE = (import.meta.env.VITE_API_URL || 'https://api.iacondo.com').replace(/\/+$/, '').replace(/\/api$/, '');

function resolveInitialSiteView() {
  if (typeof window === 'undefined') return 'info';
  const p = window.location.pathname.toLowerCase();
  if (p === '/planes' || p.startsWith('/planes/')) return 'planes';
  if (p === '/tutoriales' || p.startsWith('/tutoriales/')) return 'info';
  if (p === '/info' || p.startsWith('/info/')) return 'info';
  return 'info';
}

const WEBSITE_FEATURES = [
  {
    icon: '🤖',
    badge: 'CERO TRABAJO MANUAL',
    title: 'Nuestros Agentes de IA Crean tu Condominio por Ti',
    desc: 'Entréganos tus hojas de Excel, extractos bancarios, recibos antiguos o fotos de facturas tal como estén. Nuestros Agentes de IA ordenan todo, extraen propietarios, deudas y movimientos, y te entregan tu condominio e históricos listos en segundos.',
    highlights: ['Lee Excel, PDF, CSV y Fotos', 'Históricos listos al instante', 'No transcribes nada a mano']
  },
  {
    icon: '🚪',
    badge: 'ACCESO Y GARITA',
    title: 'Control de Acceso, Avisos a Garita y Portón GSM',
    desc: 'Anuncia visitas y deliverys a la garita gratis desde el celular. Además, genera pases QR por WhatsApp, recibe notificaciones en tiempo real cuando llega tu invitado y abre el portón telefónico identificando qué familiar autorizó cada número.',
    highlights: ['Aviso digital a garita incluido', 'Pases QR por WhatsApp', 'Notificación de llegada en vivo']
  },
  {
    icon: '💳',
    badge: 'CONTABILIDAD GRATUITA',
    title: 'Gestión Contable, Extractos y Multimoneda USD / BCV',
    desc: 'Lleva las cuentas claras de tu comunidad gratis: cobra por cuota fija, alícuotas (%) o partes iguales en Dólares ($ USD) y Bolívares (BCV), sube tus extractos bancarios y deja que la IA sugiera automáticamente de qué vivienda es cada pago.',
    highlights: ['Contabilidad y carga de extractos', 'Sugerencia automática con IA', 'Recibos digitales claros']
  },
  {
    icon: '🛠️',
    badge: '+100 PROFESIONALES',
    title: 'Reparaciones Conectadas con Cientos de Profesionales',
    desc: '¿Se dañó la bomba hidroneumática, el portón, un ascensor o hay filtraciones? Reporta la avería en segundos y conecta de inmediato con cientos de profesionales y técnicos verificados listos para presupuestar y resolver el problema.',
    highlights: ['Red de cientos de especialistas', 'Comparador de presupuestos', 'Seguimiento en tiempo real']
  },
  {
    icon: '🏊',
    badge: 'VIDA EN COMUNIDAD',
    title: 'Reserva de Áreas Comunes y Calendario Digital',
    desc: 'Organiza sin conflictos el uso del Salón de Fiesta, Caney, Parrillera, Piscina, Canchas o Gimnasio con reglas automáticas, control de horarios, validación opcional de solvencia y lista de invitados para vigilancia.',
    highlights: ['Salón, Caney, Piscina y Canchas', 'Reglas automáticas de uso', 'Lista directa para vigilancia']
  },
  {
    icon: '🗳️',
    badge: 'DECISIONES LPH',
    title: 'Cartas Consulta Digitales y Aprobación de Presupuestos',
    desc: 'Toma decisiones comunitarias desde el celular con respaldo legal: realiza sondeos rápidos, compara propuestas de proveedores y ejecuta votaciones auditables por inmueble o alícuota sin reuniones interminables.',
    highlights: ['Sondeo → Presupuestos → Votación', 'Quórum automático en vivo', 'Resultados transparentes']
  },
  {
    icon: '📈',
    badge: 'VISIÓN DIRECTIVA',
    title: 'Panel Ejecutivo con 19 Indicadores KPI en Vivo',
    desc: 'Visualiza al instante la salud financiera de tu condominio: velocidad de recaudación, semáforo de morosidad, ejecución presupuestaria, meses de reserva operativa y respaldo histórico de hasta 5 años.',
    highlights: ['19 KPIs en tiempo real', 'Respaldo histórico hasta 5 años', 'Cuentas auditables al centavo']
  },
  {
    icon: '🔄',
    badge: 'DOBLE EXPERIENCIA',
    title: 'Cambio Instantáneo Junta ↔ Vecino en 1 Clic',
    desc: 'Si formas parte de la Junta Directiva y también vives en la comunidad, alterna en un toque entre tu Panel Administrativo y tu Vista personal de Propietario sin cerrar sesión ni mezclar perfiles.',
    highlights: ['Interruptor Junta / Vecino (🔄)', 'Modo Administrador Externo', 'Funciona en celular y PC']
  },
  {
    icon: '💬',
    badge: 'ASISTENTE 24/7',
    title: 'Agente de IA Exclusivo para tu Condominio en WhatsApp',
    desc: 'Tu comunidad puede contar con su propio Agente de Inteligencia Artificial atendiendo dudas de vecinos 24/7, recibiendo comprobantes, asistiendo a la Junta Directiva y auditando cada documento automáticamente.',
    highlights: ['Atención automática 24/7', 'Lectura inteligente de soportes', 'Acompañamiento humano incluido']
  }
];

const ONBOARDING_BANKS = [
  { id: 'banesco', name: 'Banesco (Bs)' },
  { id: 'activo', name: 'Banco Activo (Bs)' },
  { id: 'mercantil', name: 'Mercantil (Bs)' },
  { id: 'provincial', name: 'BBVA Provincial (Bs)' },
  { id: 'bnc', name: 'BNC (Bs)' },
  { id: 'bancamiga', name: 'Bancamiga (Bs / USD)' },
  { id: 'bdv', name: 'Banco de Venezuela (Bs)' },
  { id: 'efectivo_usd', name: 'Caja Fuerte Efectivo ($ USD)' },
  { id: 'zelle_usdt', name: 'Zelle / Binance USDT ($ USD)' }
];

const ONBOARDING_AREAS = [
  { id: 'salon', name: '🎉 Salón de Fiesta' },
  { id: 'parrillera', name: '🍖 Caney / Parrillera' },
  { id: 'piscina', name: '🏊 Piscina' },
  { id: 'cancha', name: '🎾 Cancha Deportiva' },
  { id: 'gimnasio', name: '🏋️ Gimnasio' },
  { id: 'parque', name: '🛝 Parque Infantil' },
  { id: 'terraza', name: '🧘 Terraza / Lounge' }
];

function App() {
  const [siteView, setSiteView] = useState(resolveInitialSiteView); // 'live_app' | 'info' | 'planes'
  const [scrolled, setScrolled] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [onboardingInitialMode, setOnboardingInitialMode] = useState('wizard'); // 'wizard' | 'ai_files'
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'annual'
  const [calcUnits, setCalcUnits] = useState(40);
  const [publicTutorials, setPublicTutorials] = useState([]);
  const [loadingTutorials, setLoadingTutorials] = useState(true);
  const [tutorialAudienceFilter, setTutorialAudienceFilter] = useState('all');

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/iacondo-tutorials/public`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.ok && Array.isArray(data.tutorials)) {
          setPublicTutorials(data.tutorials);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingTutorials(false);
      });
    return () => { active = false; };
  }, []);

  const navigateSiteView = (nextView) => {
    setSiteView(nextView);
    if (typeof window !== 'undefined') {
      const targetPath = nextView === 'planes' ? '/planes' : nextView === 'info' ? '/info' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ siteView: nextView }, '', targetPath);
      }
      if (nextView === 'planes') {
        setTimeout(() => {
          const el = document.getElementById('planes');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  useEffect(() => {
    const onPopState = () => setSiteView(resolveInitialSiteView());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (siteView === 'planes') {
      const t = setTimeout(() => {
        const el = document.getElementById('planes');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return () => clearTimeout(t);
    }
  }, [siteView]);

  const openOnboarding = (mode = 'wizard') => {
    setOnboardingInitialMode(mode);
    setShowOnboardingModal(true);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const LIVE_APP_DEMO_URL =
    (import.meta.env.VITE_APP_DEMO_URL || 'https://app.iacondo.com/demo').replace(/\/+$/, '');

  useEffect(() => {
    if (siteView === 'live_app' && typeof window !== 'undefined') {
      const qs = window.location.search || '';
      window.location.replace(`${LIVE_APP_DEMO_URL}${qs}`);
    }
  }, [siteView, LIVE_APP_DEMO_URL]);

  if (siteView === 'live_app') {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          background: '#0b1120',
          color: '#f8fafc',
          padding: '1.5rem',
          textAlign: 'center',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}
      >
        <div style={{ fontSize: '1.25rem', fontWeight: '800' }}>Abriendo IA Condo...</div>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', maxWidth: '380px', margin: 0 }}>
          Cargando tu espacio en IA Condo...
        </p>
        <a
          href={LIVE_APP_DEMO_URL}
          style={{
            padding: '0.75rem 1.4rem',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0284c7, #2563eb)',
            color: '#fff',
            fontWeight: '800',
            textDecoration: 'none'
          }}
        >
          Entrar ahora a IA Condo
        </a>
      </div>
    );
  }

  const whatsappFilesUrl =
    'https://wa.me/584222537239?text=' +
    encodeURIComponent(
      'Hola Sofía, quiero empezar a gestionar mi condominio gratis con IA Condo y enviarles nuestros archivos (Excel, extractos y facturas) para que sus Agentes de IA creen toda nuestra información.'
    );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* NAVBAR */}
      <nav
        className="site-navbar"
        style={{
          background: scrolled ? 'rgba(6, 13, 24, 0.92)' : 'rgba(6, 13, 24, 0.45)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderBottom: scrolled ? '1px solid var(--border-light)' : '1px solid transparent'
        }}
      >
        <div
          className="site-brand"
          onClick={() => {
            navigateSiteView('info');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          style={{ cursor: 'pointer' }}
          title="Inicio IA Condo"
        >
          <img src="/logo-iacondo.png" alt="Logo IA Condo" className="site-brand-logo" />
          <span>IACONDO<span style={{ color: 'var(--accent-primary)' }}>.COM</span></span>
        </div>
        <div className="site-nav-actions">
          <a href="#tutoriales" className="btn btn-secondary site-nav-btn hide-on-mobile">🎥 Tutoriales</a>
          <a href="#planes" className="btn btn-secondary site-nav-btn hide-on-mobile">💎 Precios</a>
          <a href="#contacto" className="btn btn-secondary site-nav-btn hide-on-mobile">💬 Contacto</a>
          <a
            href="https://app.iacondo.com/demo"
            className="btn btn-primary site-nav-btn"
            style={{ background: 'linear-gradient(135deg, #0284c7, #2563eb)', border: 'none', color: '#ffffff' }}
          >
            👀 <span className="hide-on-mobile">Ver Demo</span><span className="show-on-mobile-inline">Demo</span>
          </a>
          <a
            href="https://app.iacondo.com/login"
            className="btn btn-secondary site-nav-btn"
            style={{ borderColor: 'rgba(148, 163, 184, 0.5)', color: '#f8fafc' }}
          >
            🔐 <span className="hide-on-mobile">Iniciar Sesión</span><span className="show-on-mobile-inline">Login</span>
          </a>
          <button
            type="button"
            onClick={() => openOnboarding('wizard')}
            className="btn btn-primary site-nav-btn hide-on-mobile"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none' }}
          >
            ✨ Empezar Gratis
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section">
        {/* Desktop Full-Bleed Background Image & Overlay: Cerebro IA conectado a los 6 Servicios */}
        <div className="hero-bg-desktop">
          <img
            src="/hero-cerebro-ia.jpg?v=2"
            alt="Cerebro IA conectado a Barrera de Acceso, Finanzas, Reserva Áreas Comunes, Mejoras y Reparaciones, Presupuestos y Agente de WhatsApp"
          />
        </div>
        <div className="hero-bg-overlay" />

        {/* Mobile Panoramic Showcase: Cerebro IA y sus 6 Servicios sin recortes ni huecos negros */}
        <div className="hero-mobile-artwork">
          <img
            src="/hero-cerebro-ia.jpg?v=2"
            alt="Cerebro IA conectado a Barrera de Acceso, Finanzas, Reserva Áreas Comunes, Mejoras y Reparaciones, Presupuestos y Agente de WhatsApp"
          />
        </div>

        <div className="hero-card fade-in-up">
          <span className="hero-eyebrow">
            ✨ EMPIEZA GRATIS • LA NUEVA ERA PARA TU COMUNIDAD
          </span>
          <h1 style={{ fontSize: 'clamp(1.38rem, 1rem + 2.2vw, 2.75rem)', fontWeight: '900', marginBottom: '0.65rem', wordBreak: 'break-word', lineHeight: 1.14 }}>
            Ya puedes usar la <span className="text-gradient">Inteligencia Artificial</span> para gestionar tu Condominio.
          </h1>
          <p style={{ fontSize: 'clamp(0.84rem, 0.79rem + 0.25vw, 1.02rem)', color: '#e2e8f0', maxWidth: '560px', margin: '0 auto 0.85rem auto', lineHeight: '1.5' }}>
            Moderniza las finanzas, la garita y el mantenimiento de tu comunidad con una <strong>plataforma gratuita para siempre</strong>. Y sin cargar nada a mano: <strong>nuestros Agentes de IA crean tu condominio e históricos en segundos</strong> desde tus archivos actuales.
          </p>

          {/* Píldoras de Valor Claras y Sin Fricción */}
          <div className="hero-pills-wrap">
            <span className="hero-pill" style={{ background: 'rgba(15, 23, 42, 0.88)', border: '1px solid rgba(52, 211, 153, 0.5)', color: '#6ee7b7' }}>
              ✓ Gestión base Gratis siempre
            </span>
            <span className="hero-pill" style={{ background: 'rgba(15, 23, 42, 0.88)', border: '1px solid rgba(56, 189, 248, 0.5)', color: '#7dd3fc' }}>
              🤖 Los Agentes IA cargan tus datos
            </span>
            <span className="hero-pill" style={{ background: 'rgba(15, 23, 42, 0.88)', border: '1px solid rgba(251, 191, 36, 0.45)', color: '#fde68a' }}>
              🎁 30 días de IA Premium de regalo
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.58rem', alignItems: 'center', width: '100%' }}>
            <a
              href="https://app.iacondo.com/demo"
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: 'clamp(0.78rem, 2vw, 0.95rem) 1.25rem',
                fontSize: 'clamp(0.88rem, 0.82rem + 0.3vw, 1.05rem)',
                fontWeight: '900',
                background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                boxShadow: '0 10px 28px rgba(37, 99, 235, 0.45)',
                whiteSpace: 'normal',
                textAlign: 'center',
                borderRadius: '999px',
                border: 'none',
                textDecoration: 'none',
                color: '#ffffff'
              }}
            >
              👀 Ver Demo Interactiva ahora (sin registro)
            </a>
            <button
              type="button"
              onClick={() => openOnboarding('wizard')}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: 'clamp(0.72rem, 1.8vw, 0.86rem) 1.2rem',
                fontSize: 'clamp(0.84rem, 0.78rem + 0.25vw, 0.98rem)',
                fontWeight: '900',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                boxShadow: '0 8px 22px rgba(16, 185, 129, 0.35)',
                whiteSpace: 'normal',
                textAlign: 'center',
                borderRadius: '999px',
                border: 'none'
              }}
            >
              🚀 Activar mi Condominio Gratis Ahora
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '0.5rem', width: '100%' }}>
              <a
                href="https://app.iacondo.com/login"
                className="btn btn-secondary"
                style={{
                  width: '100%',
                  padding: '0.64rem 0.75rem',
                  fontSize: 'clamp(0.76rem, 0.72rem + 0.2vw, 0.88rem)',
                  fontWeight: '800',
                  background: 'rgba(15, 23, 42, 0.78)',
                  borderColor: 'rgba(148, 163, 184, 0.45)',
                  color: '#f8fafc',
                  textAlign: 'center',
                  borderRadius: '999px',
                  textDecoration: 'none'
                }}
              >
                🔐 Iniciar Sesión
              </a>
              <a
                href="#contacto"
                className="btn btn-secondary"
                style={{
                  width: '100%',
                  padding: '0.64rem 0.75rem',
                  fontSize: 'clamp(0.76rem, 0.72rem + 0.2vw, 0.88rem)',
                  fontWeight: '800',
                  background: 'rgba(14, 165, 233, 0.16)',
                  borderColor: 'rgba(56, 189, 248, 0.5)',
                  color: '#7dd3fc',
                  textAlign: 'center',
                  borderRadius: '999px',
                  textDecoration: 'none'
                }}
              >
                💬 Contacto
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN ESTRELLA: NUESTROS AGENTES DE IA CREAN TODOS TUS DATOS EN SEGUNDOS */}
      <section
        id="migracion-ia"
        style={{
          padding: 'clamp(3.5rem, 7vw, 5.5rem) 5%',
          background: 'linear-gradient(180deg, #030914 0%, #071326 50%, var(--bg-main) 100%)',
          borderTop: '1px solid rgba(56, 189, 248, 0.18)',
          borderBottom: '1px solid rgba(16, 185, 129, 0.18)',
          width: '100%',
          overflowX: 'clip'
        }}
      >
        <div style={{ maxWidth: '1180px', width: '100%', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.4rem' }}>
            <span style={{
              display: 'inline-block',
              padding: '0.38rem 1rem',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.45)',
              color: '#34d399',
              fontSize: '0.78rem',
              fontWeight: '900',
              letterSpacing: '0.5px',
              marginBottom: '0.85rem'
            }}>
              🤖 CERO COMPLICACIONES • NUESTROS AGENTES DE IA HACEN EL TRABAJO POR TI
            </span>
            <h2 style={{ fontSize: 'clamp(1.65rem, 1.25rem + 2.1vw, 2.65rem)', fontWeight: '900', color: '#ffffff', maxWidth: '920px', margin: '0 auto 0.9rem auto', lineHeight: 1.18 }}>
              No transcribas nada a mano: <span className="text-gradient">sube tus archivos</span> y nuestros Agentes de IA arman tu condominio en segundos.
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: 'clamp(0.96rem, 0.9rem + 0.3vw, 1.12rem)', maxWidth: '790px', margin: '0 auto', lineHeight: 1.65 }}>
              Cambiar a una gestión moderna ya no es una tarea pesada. Entréganos tus cuadros de Excel, estados de cuenta bancarios, recibos anteriores o facturas sin ordenarlos: nuestros Agentes de IA extraen toda la información y dejan tu condominio listo para operar de inmediato.
            </p>
          </div>

          {/* 3 Pasos Visuales de la Carga Masiva IA */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.35rem', marginBottom: '2rem' }}>
            <div className="glass-panel" style={{ borderColor: 'rgba(56, 189, 248, 0.35)', background: 'rgba(15, 23, 42, 0.65)' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(56, 189, 248, 0.16)', color: '#38bdf8', padding: '0.28rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '900', marginBottom: '0.85rem' }}>
                1 • ENTREGA TUS ARCHIVOS
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#ffffff', fontWeight: '800', marginBottom: '0.55rem' }}>
                📥 Sube todo tal como lo tengas
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.58, margin: 0 }}>
                Arrastra de una sola vez tus hojas de Excel de vecinos o deudas, extractos bancarios en PDF/CSV, recibos antiguos y fotos de facturas.
              </p>
            </div>

            <div className="glass-panel" style={{ borderColor: 'rgba(16, 185, 129, 0.4)', background: 'rgba(15, 23, 42, 0.65)' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(16, 185, 129, 0.18)', color: '#34d399', padding: '0.28rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '900', marginBottom: '0.85rem' }}>
                2 • LOS AGENTES IA TRABAJAN POR TI
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#ffffff', fontWeight: '800', marginBottom: '0.55rem' }}>
                🧠 Crean Propietarios, Cuentas e Historial
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.58, margin: 0 }}>
                Nuestros Agentes de IA ordenan cada documento, crean todas las viviendas, registran saldos e históricos y te avisan si algún número requiere revisión.
              </p>
            </div>

            <div className="glass-panel" style={{ borderColor: 'rgba(168, 85, 247, 0.4)', background: 'rgba(15, 23, 42, 0.65)' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(168, 85, 247, 0.18)', color: '#d8b4fe', padding: '0.28rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '900', marginBottom: '0.85rem' }}>
                3 • GESTIONA CON IA HOY MISMO
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#ffffff', fontWeight: '800', marginBottom: '0.55rem' }}>
                ✨ Tu Comunidad Lista en Segundos
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.58, margin: 0 }}>
                Comienzas de inmediato con tu plataforma gratuita activa y disfrutas además de 30 días de regalo con todas las automatizaciones Premium de IA.
              </p>
            </div>
          </div>

          {/* Caja de Acción: Hazlo tú mismo en segundos con IA o envíalos por WhatsApp */}
          <div
            className="glass-panel"
            style={{
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(14, 165, 233, 0.16) 100%)',
              border: '1.5px solid rgba(52, 211, 153, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.25rem',
              padding: 'clamp(1.35rem, 3.5vw, 2rem)'
            }}
          >
            <div style={{ maxWidth: '620px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
                {['📊 Excel (.xlsx / .csv)', '🏦 Extractos Bancarios PDF', '🧾 Facturas y Recibos', '🏘️ Históricos Completos'].map((tag, i) => (
                  <span key={i} style={{ fontSize: '0.73rem', fontWeight: '800', padding: '0.2rem 0.6rem', borderRadius: '999px', background: 'rgba(6, 13, 24, 0.7)', color: '#7dd3fc', border: '1px solid rgba(56, 189, 248, 0.35)' }}>
                    {tag}
                  </span>
                ))}
              </div>
              <h3 style={{ fontSize: 'clamp(1.15rem, 1rem + 0.9vw, 1.45rem)', color: '#ffffff', marginBottom: '0.35rem', fontWeight: '900' }}>
                Deja que nuestros Agentes de IA carguen todo por ti ahora mismo
              </h3>
              <p style={{ color: '#e2e8f0', fontSize: '0.9rem', margin: 0, lineHeight: 1.5 }}>
                Sube tus archivos directamente al asistente inteligente en segundos o envíanoslos por WhatsApp para entregarte tu condominio completamente configurado.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', minWidth: 'min(100%, 300px)' }}>
              <button
                type="button"
                onClick={() => openOnboarding('ai_files')}
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  border: 'none',
                  padding: '0.9rem 1.4rem',
                  fontWeight: '900',
                  fontSize: '0.95rem',
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px rgba(16, 185, 129, 0.38)',
                  whiteSpace: 'normal',
                  textAlign: 'center'
                }}
              >
                🤖 Que la IA arme mi Condominio ahora →
              </button>
              <a
                href={whatsappFilesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{
                  background: 'rgba(6, 13, 24, 0.75)',
                  borderColor: 'rgba(37, 211, 102, 0.6)',
                  color: '#6ee7b7',
                  padding: '0.78rem 1.25rem',
                  fontWeight: '800',
                  fontSize: '0.88rem',
                  borderRadius: '12px',
                  whiteSpace: 'normal',
                  textAlign: 'center'
                }}
              >
                💬 Enviar Archivos por WhatsApp a Nuestro Equipo
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION: TODAS LAS BONDADES Y FUNCIONALIDADES DE IACONDO */}
      <section id="features" style={{ padding: 'clamp(4rem, 8vw, 6.5rem) 5%', background: 'var(--bg-main)', width: '100%', overflowX: 'clip' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'clamp(2.5rem, 5vw, 4rem)' }} className="fade-in-up delay-1">
            <span style={{
              display: 'inline-block',
              padding: '0.35rem 0.9rem',
              borderRadius: '999px',
              background: 'rgba(14, 165, 233, 0.12)',
              border: '1px solid rgba(14, 165, 233, 0.3)',
              color: '#38bdf8',
              fontSize: '0.78rem',
              fontWeight: '800',
              letterSpacing: '0.5px',
              marginBottom: '0.85rem'
            }}>
              ⚡ ECOSISTEMA COMPLETO DE GESTIÓN Y CONVIVENCIA
            </span>
            <h2 style={{ fontSize: 'clamp(1.7rem, 1.3rem + 2.2vw, 2.75rem)', fontWeight: '800', color: '#ffffff' }}>
              Convierte la administración de tu comunidad en una <span className="text-gradient">Experiencia Inteligente</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.98rem, 0.92rem + 0.35vw, 1.15rem)', maxWidth: '760px', margin: '0.9rem auto 0 auto', lineHeight: 1.65 }}>
              Desde llevar las cuentas y avisar a la garita sin costo, hasta conectar con cientos de profesionales para cualquier reparación o delegar el trabajo operativo en tu propio Agente de IA.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 'clamp(1.25rem, 3vw, 1.85rem)', width: '100%' }}>
            {WEBSITE_FEATURES.map((feat, idx) => (
              <FeatureCard
                key={idx}
                icon={feat.icon}
                badge={feat.badge}
                title={feat.title}
                desc={feat.desc}
                highlights={feat.highlights}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECCIÓN DE VIDEOS TUTORIALES DINÁMICOS (SINCRONIZADOS CON PANEL CORPORATIVO) */}
      <section
        id="tutoriales"
        style={{
          padding: 'clamp(3.5rem, 7vw, 5.5rem) 5%',
          background: 'linear-gradient(180deg, #060f1e 0%, #091529 50%, var(--bg-main) 100%)',
          borderTop: '1px solid rgba(56, 189, 248, 0.16)',
          width: '100%',
          overflowX: 'clip'
        }}
      >
        <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.2rem' }}>
            <span style={{
              display: 'inline-block',
              padding: '0.38rem 1rem',
              borderRadius: '999px',
              background: 'rgba(56, 189, 248, 0.14)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              color: '#7dd3fc',
              fontSize: '0.78rem',
              fontWeight: '900',
              letterSpacing: '0.5px',
              marginBottom: '0.85rem'
            }}>
              🎥 GUÍAS PASO A PASO • APRENDE EN SEGUNDOS
            </span>
            <h2 style={{ fontSize: 'clamp(1.65rem, 1.25rem + 2.1vw, 2.55rem)', fontWeight: '900', color: '#ffffff', maxWidth: '820px', margin: '0 auto 0.75rem auto', lineHeight: 1.18 }}>
              Videos Tutoriales de <span className="text-gradient">IA Condo</span>
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: 'clamp(0.95rem, 0.89rem + 0.3vw, 1.08rem)', maxWidth: '720px', margin: '0 auto', lineHeight: 1.6 }}>
              Mira cómo funciona la plataforma para vecinos, garitas de vigilancia y Juntas Directivas antes de probarla.
            </p>
          </div>

          {publicTutorials.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
              {[
                { id: 'all', label: 'Todos' },
                { id: 'garita', label: '🛡️ Garita / Vigilancia' },
                { id: 'vecinos', label: '🏘️ Vecinos' },
                { id: 'junta', label: '🏢 Junta / Admin' }
              ].map((flt) => {
                const active = tutorialAudienceFilter === flt.id;
                return (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setTutorialAudienceFilter(flt.id)}
                    style={{
                      padding: '0.45rem 0.95rem',
                      borderRadius: '999px',
                      border: active ? '1.5px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.3)',
                      background: active ? 'rgba(56, 189, 248, 0.18)' : 'rgba(15, 23, 42, 0.65)',
                      color: active ? '#7dd3fc' : '#cbd5e1',
                      fontWeight: '700',
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    {flt.label}
                  </button>
                );
              })}
            </div>
          )}

          {loadingTutorials ? (
            <div style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem 0' }}>
              Cargando videos tutoriales...
            </div>
          ) : (() => {
            const filtered = publicTutorials.filter((t) => {
              if (tutorialAudienceFilter === 'all') return true;
              const aud = String(t.audience || 'todos').toLowerCase();
              return aud === tutorialAudienceFilter || aud === 'todos';
            });

            if (filtered.length === 0) {
              return (
                <div className="glass-panel" style={{ textAlign: 'center', padding: '2.2rem 1.5rem', maxWidth: '640px', margin: '0 auto' }}>
                  <p style={{ color: '#cbd5e1', marginBottom: '1.1rem', fontSize: '0.96rem' }}>
                    {publicTutorials.length === 0
                      ? 'Estamos publicando nuevos videos tutoriales para tu comunidad. Mientras tanto, explora la demo interactiva en vivo.'
                      : 'No hay videos en esta categoría todavía. Selecciona "Todos" para ver los tutoriales disponibles.'}
                  </p>
                  <a
                    href="https://app.iacondo.com/demo"
                    className="btn btn-primary"
                    style={{ textDecoration: 'none', background: 'linear-gradient(135deg, #0284c7, #2563eb)', border: 'none' }}
                  >
                    👀 Ver Demo Interactiva
                  </a>
                </div>
              );
            }

            return (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))', gap: '1.4rem' }}>
                {filtered.map((tut) => {
                  const audLabel =
                    tut.audience === 'garita' ? '🛡️ Garita / Vigilancia' :
                    tut.audience === 'vecinos' ? '🏘️ Propietarios y Vecinos' :
                    tut.audience === 'junta' ? '🏢 Junta Directiva' :
                    '✨ Toda la Comunidad';
                  return (
                    <div
                      key={tut._id || tut.videoUrl}
                      className="glass-panel"
                      style={{
                        padding: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                        background: 'rgba(15, 23, 42, 0.72)',
                        borderColor: 'rgba(56, 189, 248, 0.28)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: '800',
                          color: '#7dd3fc',
                          background: 'rgba(56, 189, 248, 0.14)',
                          border: '1px solid rgba(56, 189, 248, 0.35)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '999px'
                        }}>
                          {audLabel}
                        </span>
                      </div>
                      <video
                        src={tut.videoUrl}
                        controls
                        playsInline
                        preload="metadata"
                        style={{
                          width: '100%',
                          maxHeight: '240px',
                          borderRadius: '10px',
                          background: '#020617',
                          objectFit: 'contain'
                        }}
                      />
                      <div>
                        <h3 style={{ fontSize: '1.04rem', fontWeight: '800', color: '#ffffff', margin: '0 0 0.3rem 0' }}>
                          {tut.title}
                        </h3>
                        {tut.caption && (
                          <p style={{ color: '#cbd5e1', fontSize: '0.86rem', lineHeight: 1.5, margin: 0 }}>
                            {tut.caption}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      </section>

      {/* SECCIÓN DE SUSCRIPCIÓN Y PLANES: GRATIS PARA SIEMPRE + PLANES HÍBRIDOS (VIVIENDAS + OPERACIONES/IA) */}
      <section
        id="planes"
        style={{
          padding: 'clamp(3.8rem, 7vw, 6rem) 5%',
          background: 'linear-gradient(180deg, var(--bg-main) 0%, #081224 55%, var(--bg-main) 100%)',
          borderTop: '1px solid rgba(56, 189, 248, 0.16)',
          width: '100%',
          overflowX: 'clip'
        }}
      >
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.2rem' }}>
            <span style={{
              display: 'inline-block',
              padding: '0.36rem 0.95rem',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.45)',
              color: '#34d399',
              fontSize: '0.78rem',
              fontWeight: '900',
              marginBottom: '0.85rem'
            }}>
              💎 SUSCRIPCIÓN JUSTA POR VIVIENDAS Y OPERACIONES • 30 DÍAS IA GRATIS
            </span>
            <h2 style={{ fontSize: 'clamp(1.65rem, 1.25rem + 2.1vw, 2.6rem)', fontWeight: '900', color: '#ffffff', marginBottom: '0.85rem' }}>
              Gratis para toda tu Comunidad, o potenciado con <span className="text-gradient">Súper Poderes de IA</span>
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: 'clamp(0.95rem, 0.9rem + 0.3vw, 1.08rem)', maxWidth: '820px', margin: '0 auto', lineHeight: 1.65 }}>
              Al activar tu condominio disfrutas durante tus <strong>primeros 30 días de todas las funciones Premium de IA sin costo ni tarjeta</strong>. Luego eliges un plan adaptado al <strong>número de viviendas y volumen de operaciones mensuales</strong> de tu comunidad, o continúas en el <strong>Plan Comunidad Gratis para siempre</strong>.
            </p>
          </div>

          {/* CALCULADORA INTERACTIVA DE PLAN POR NÚMERO DE VIVIENDAS + INTERRUPTOR MENSUAL/ANUAL */}
          {(() => {
            const units = Number(calcUnits) || 40;
            const recommendedPlan =
              units <= 30
                ? {
                    id: 'basic',
                    name: 'Plan Residencial Básico',
                    monthlyUSD: 19,
                    annualUSD: 190,
                    opsLabel: '150 operaciones/mes + 50 lecturas IA + 300 chats WhatsApp IA',
                    vaultLabel: 'Bóveda Fiscal de 1 año (1 GB)'
                  }
                : units <= 100
                ? {
                    id: 'pro',
                    name: 'Plan Condominio Pro IA',
                    monthlyUSD: 39,
                    annualUSD: 390,
                    opsLabel: '500 operaciones/mes + 200 lecturas IA + 1.000 chats WhatsApp IA',
                    vaultLabel: 'Bóveda Legal Auditable de 3 años (5 GB)'
                  }
                : {
                    id: 'enterprise',
                    name: 'Plan Gran Conjunto / Administradora',
                    monthlyUSD: 79 + Math.max(0, units - 200) * 0.35,
                    annualUSD: Math.round((79 + Math.max(0, units - 200) * 0.35) * 10),
                    opsLabel: 'Operaciones Ilimitadas + 600 lecturas IA + 3.500 chats WhatsApp IA',
                    vaultLabel: 'Bóveda Forense de 5 años (20 GB)'
                  };

            const effectiveMonthlyUSD =
              billingCycle === 'annual'
                ? Number((recommendedPlan.annualUSD / 12).toFixed(2))
                : Number(recommendedPlan.monthlyUSD.toFixed(2));
            const costPerUnitUSD = Number((effectiveMonthlyUSD / Math.max(1, units)).toFixed(2));

            return (
              <div
                className="glass-panel"
                style={{
                  background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.92) 0%, rgba(14, 165, 233, 0.14) 100%)',
                  border: '1.5px solid rgba(56, 189, 248, 0.45)',
                  marginBottom: '2.2rem',
                  padding: 'clamp(1.25rem, 3vw, 1.85rem)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div>
                    <div style={{ fontSize: '0.76rem', fontWeight: '900', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      🧮 Calculadora de Suscripción por Vivienda y Operaciones
                    </div>
                    <h3 style={{ fontSize: 'clamp(1.1rem, 1rem + 0.6vw, 1.38rem)', fontWeight: '900', color: '#ffffff', margin: '0.2rem 0 0 0' }}>
                      ¿Cuántas casas o apartamentos tiene tu condominio?
                    </h3>
                  </div>

                  {/* Selector Ciclo Mensual vs Anual */}
                  <div
                    role="group"
                    aria-label="Ciclo de facturación"
                    style={{
                      display: 'inline-flex',
                      background: 'rgba(6, 13, 24, 0.85)',
                      padding: '0.3rem',
                      borderRadius: '999px',
                      border: '1px solid rgba(148, 163, 184, 0.25)',
                      gap: '0.3rem'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      style={{
                        padding: '0.45rem 0.95rem',
                        borderRadius: '999px',
                        border: 'none',
                        background: billingCycle === 'monthly' ? 'linear-gradient(135deg, #0ea5e9, #2563eb)' : 'transparent',
                        color: billingCycle === 'monthly' ? '#ffffff' : '#94a3b8',
                        fontWeight: '800',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      Pago Mensual
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle('annual')}
                      style={{
                        padding: '0.45rem 0.95rem',
                        borderRadius: '999px',
                        border: 'none',
                        background: billingCycle === 'annual' ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
                        color: billingCycle === 'annual' ? '#ffffff' : '#94a3b8',
                        fontWeight: '800',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                    >
                      <span>Anual</span>
                      <span style={{ background: 'rgba(251, 191, 36, 0.22)', color: '#fde68a', padding: '0.1rem 0.45rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: '900' }}>
                        2 Meses Gratis
                      </span>
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.35rem', alignItems: 'center' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem' }}>
                      <label htmlFor="calc-units-range" style={{ fontSize: '0.9rem', color: '#cbd5e1', fontWeight: '700' }}>
                        Tamaño de tu comunidad:
                      </label>
                      <span style={{ fontSize: '1.5rem', fontWeight: '900', color: '#38bdf8' }}>
                        {units} {units === 1 ? 'vivienda' : 'viviendas'}
                      </span>
                    </div>

                    <input
                      id="calc-units-range"
                      type="range"
                      min="5"
                      max="250"
                      step="1"
                      value={units}
                      onChange={(e) => setCalcUnits(Number(e.target.value))}
                      style={{ width: '100%', accentColor: '#10b981', cursor: 'pointer', height: '8px' }}
                    />

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.75rem' }}>
                      {[
                        { label: '15 casas (Pequeño)', val: 15 },
                        { label: '30 viviendas', val: 30 },
                        { label: '60 aptos (Mediano)', val: 60 },
                        { label: '120 aptos (Grande)', val: 120 },
                        { label: '200+ viviendas', val: 200 }
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => setCalcUnits(preset.val)}
                          style={{
                            padding: '0.3rem 0.65rem',
                            borderRadius: '999px',
                            fontSize: '0.74rem',
                            fontWeight: '800',
                            cursor: 'pointer',
                            border: units === preset.val ? '1px solid #34d399' : '1px solid rgba(148, 163, 184, 0.28)',
                            background: units === preset.val ? 'rgba(16, 185, 129, 0.2)' : 'rgba(6, 13, 24, 0.65)',
                            color: units === preset.val ? '#6ee7b7' : '#cbd5e1'
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Resultado instantáneo de la calculadora */}
                  <div
                    style={{
                      background: 'rgba(6, 13, 24, 0.78)',
                      border: '1px solid rgba(52, 211, 153, 0.4)',
                      borderRadius: '14px',
                      padding: '1.1rem 1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: '900', color: '#34d399', textTransform: 'uppercase' }}>
                        ✨ Plan IA Recomendado: {recommendedPlan.name}
                      </span>
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#fde68a', background: 'rgba(251, 191, 36, 0.14)', padding: '0.18rem 0.55rem', borderRadius: '999px' }}>
                        Primeros 30 días: $0
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 'clamp(1.6rem, 1.3rem + 1vw, 2.15rem)', fontWeight: '900', color: '#ffffff' }}>
                        ${costPerUnitUSD} USD
                      </span>
                      <span style={{ fontSize: '0.9rem', color: '#6ee7b7', fontWeight: '800' }}>
                        por vivienda al mes
                      </span>
                      <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                        (Total edificio: ${effectiveMonthlyUSD}/mes)
                      </span>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.45 }}>
                      Incluye: <strong>{recommendedPlan.opsLabel}</strong> y <strong>{recommendedPlan.vaultLabel}</strong>.
                      {units <= 20 && (
                        <span style={{ display: 'block', color: '#34d399', marginTop: '0.25rem', fontWeight: '700' }}>
                          💡 Por tener {units} viviendas, también calificas para el Plan Comunidad Gratis ($0/mes en modo manual).
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* CUADRÍCULA DE LOS 4 PLANES OFICIALES */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 272px), 1fr))', gap: '1.25rem', alignItems: 'stretch', marginBottom: '2.2rem' }}>
            {[
              {
                id: 'free',
                badge: '🌱 GRATIS SIEMPRE',
                badgeBg: 'rgba(16, 185, 129, 0.18)',
                badgeColor: '#34d399',
                borderColor: 'rgba(16, 185, 129, 0.45)',
                title: 'Comunidad Gratis',
                priceLabel: '$0',
                periodLabel: '/ siempre',
                unitNote: 'Hasta 20 viviendas (o modo manual básico)',
                desc: 'Para juntas que desean llevar su contabilidad manual y garita básica sin pagar mensualidad.',
                features: [
                  'Hasta 20 viviendas sin costo mensual',
                  'Hasta 50 operaciones contables manuales / mes',
                  '30 pases QR de visita a garita / mes (Web Push gratis)',
                  'Hasta 2 cuentas bancarias o cajas en USD / BCV',
                  'Retención temporal de comprobantes por 15 días',
                  'Acceso a +100 profesionales de reparaciones'
                ],
                ctaText: '✨ Empezar Gratis',
                ctaMode: 'wizard',
                highlight: false
              },
              {
                id: 'basic',
                badge: '🏘️ HASTA 30 VIVIENDAS',
                badgeBg: 'rgba(56, 189, 248, 0.18)',
                badgeColor: '#7dd3fc',
                borderColor: 'rgba(56, 189, 248, 0.42)',
                title: 'Residencial Básico',
                priceLabel: billingCycle === 'annual' ? '$15.80' : '$19',
                periodLabel: '/ mes',
                unitNote: billingCycle === 'annual' ? 'Facturado $190/año (~$0.52 por casa/mes)' : 'Equivale a ~$0.63 por vivienda al mes',
                desc: 'Ideal para calles cerradas, edificios pequeños y conjuntos de hasta 30 unidades con IA activa.',
                features: [
                  'Hasta 30 viviendas registradas',
                  '150 operaciones contables / mes (Pagos + Gastos)',
                  '50 lecturas con IA / mes (Facturas, capturas y extractos)',
                  '300 mensajes del Agente IA 24/7 en WhatsApp / mes',
                  '300 pases QR de garita / mes + Mando Portón',
                  'Bóveda Fiscal de Imágenes y PDFs por 1 año (1 GB)'
                ],
                ctaText: '🚀 Probar 30 Días Gratis',
                ctaMode: 'ai_files',
                highlight: false
              },
              {
                id: 'pro',
                badge: '⭐ MÁS POPULAR • 31 A 100 VIV.',
                badgeBg: 'rgba(251, 191, 36, 0.22)',
                badgeColor: '#fde68a',
                borderColor: 'rgba(56, 189, 248, 0.75)',
                title: 'Condominio Pro IA',
                priceLabel: billingCycle === 'annual' ? '$32.50' : '$39',
                periodLabel: '/ mes',
                unitNote: billingCycle === 'annual' ? 'Facturado $390/año (~$0.39 por apto/mes)' : 'Equivale a ~$0.39 - $0.55 por vivienda/mes',
                desc: 'Automatización total con IA para edificios y conjuntos residenciales medianos con alto movimiento.',
                features: [
                  'De 31 a 100 viviendas registradas',
                  '500 operaciones contables / mes + Conciliación IA',
                  '200 lecturas OCR con IA / mes (Extractos y Facturas)',
                  '1.000 mensajes del Agente IA 24/7 en WhatsApp / mes',
                  'Pases QR y Accesos de Garita Ilimitados + Alertas en vivo',
                  'Cuentas ilimitadas + Cartas Consulta LPH ilimitadas',
                  'Bóveda Legal Auditable de 3 años (5 GB)'
                ],
                ctaText: '🚀 Activar 30 Días Pro IA Gratis',
                ctaMode: 'ai_files',
                highlight: true
              },
              {
                id: 'enterprise',
                badge: '🏢 101 A 200+ VIVIENDAS',
                badgeBg: 'rgba(168, 85, 247, 0.22)',
                badgeColor: '#e9d5ff',
                borderColor: 'rgba(168, 85, 247, 0.5)',
                title: 'Gran Conjunto / Admin',
                priceLabel: billingCycle === 'annual' ? '$65.80' : '$79',
                periodLabel: '/ mes',
                unitNote: 'Hasta 200 viviendas (+$0.35 por vivienda adicional)',
                desc: 'Para grandes urbanismos, conjuntos multi-torre y empresas administradoras de condominios.',
                features: [
                  'De 101 a 200+ viviendas (Multi-torre / Urbanismos)',
                  'Operaciones contables ilimitadas (+2.000 / mes)',
                  '600 lecturas con IA / mes + Auditoría Forense IA',
                  '3.500 mensajes del Agente IA 24/7 en WhatsApp / mes',
                  'Múltiples Garitas de Vigilancia + API Externa',
                  'Bóveda Forense Blindada de 5 años (20 GB) + Soporte VIP'
                ],
                ctaText: '👑 Activar Plan Gran Conjunto',
                ctaMode: 'ai_files',
                highlight: false
              }
            ].map((plan) => (
              <div
                key={plan.id}
                className="glass-panel"
                style={{
                  background: plan.highlight
                    ? 'linear-gradient(160deg, rgba(14, 165, 233, 0.2) 0%, rgba(15, 23, 42, 0.92) 100%)'
                    : 'rgba(15, 23, 42, 0.76)',
                  border: `${plan.highlight ? '2px' : '1.5px'} solid ${plan.borderColor}`,
                  boxShadow: plan.highlight ? '0 20px 50px rgba(14, 165, 233, 0.22)' : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '1.35rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: '900', padding: '0.24rem 0.65rem', borderRadius: '999px', background: plan.badgeBg, color: plan.badgeColor }}>
                      {plan.badge}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.3rem', fontWeight: '900', color: '#ffffff', marginBottom: '0.3rem' }}>
                    {plan.title}
                  </h3>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '2rem', fontWeight: '900', color: '#ffffff' }}>{plan.priceLabel}</span>
                    <span style={{ fontSize: '0.88rem', color: '#94a3b8', fontWeight: '700' }}>{plan.periodLabel}</span>
                  </div>

                  <div style={{ fontSize: '0.76rem', color: '#38bdf8', fontWeight: '800', marginBottom: '0.75rem' }}>
                    {plan.unitNote}
                  </div>

                  <p style={{ color: '#cbd5e1', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: 1.5 }}>
                    {plan.desc}
                  </p>

                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.35rem', padding: 0 }}>
                    {plan.features.map((featText, fIdx) => (
                      <BenefitItem key={fIdx} text={featText} />
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openOnboarding(plan.ctaMode)}
                  className={plan.highlight ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{
                    width: '100%',
                    padding: '0.85rem 1rem',
                    fontWeight: '900',
                    fontSize: '0.88rem',
                    background: plan.highlight
                      ? 'linear-gradient(135deg, #0ea5e9 0%, #10b981 100%)'
                      : plan.id === 'free'
                      ? 'rgba(16, 185, 129, 0.15)'
                      : 'rgba(56, 189, 248, 0.14)',
                    borderColor: plan.id === 'free' ? 'rgba(16, 185, 129, 0.55)' : 'rgba(56, 189, 248, 0.45)',
                    color: plan.highlight ? '#ffffff' : plan.id === 'free' ? '#6ee7b7' : '#7dd3fc',
                    borderRadius: '12px',
                    whiteSpace: 'normal',
                    textAlign: 'center'
                  }}
                >
                  {plan.ctaText}
                </button>
              </div>
            ))}
          </div>

          {/* PLAN INDIVIDUAL VECINO IA (B2C — 30 DÍAS GRATIS + MICRO-SUSCRIPCIÓN DIRECTA SIN ASAMBLEA) */}
          <div
            className="glass-panel"
            style={{
              background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.16) 0%, rgba(16, 185, 129, 0.12) 100%)',
              border: '1.5px solid rgba(56, 189, 248, 0.45)',
              padding: 'clamp(1.2rem, 3vw, 1.75rem)',
              marginBottom: '1.35rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '1 1 320px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: '900', color: '#7dd3fc', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  🏡 PLAN INDIVIDUAL USUARIO / VECINO (B2C) · 30 DÍAS GRATIS SIN TARJETA
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '900', color: '#ffffff', margin: '0.25rem 0 0.45rem 0' }}>
                  Plan Vecino IA — Actívalo tú mismo sin esperar aprobación de la Junta
                </h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.88rem', margin: '0 0 0.75rem 0', lineHeight: 1.55 }}>
                  Al validar tu teléfono por WhatsApp recibes <strong>30 días gratis</strong> para solicitar invitaciones y pases QR directo al Agente IA por WhatsApp y recibir avisos automáticos en el instante en que llega tu visita o delivery a la garita.
                </p>
                <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.82rem', color: '#e2e8f0', fontWeight: '700' }}>
                  <span>✓ Pases QR de visitas y deliverys por WhatsApp IA</span>
                  <span>✓ Avisos automáticos de llegada en garita</span>
                  <span>✓ Acceso sin claves con código de 6 dígitos</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem', minWidth: '210px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                  <span style={{ fontSize: '2.1rem', fontWeight: '900', color: '#ffffff' }}>
                    {billingCycle === 'annual' ? '$1.58' : '$1.99'}
                  </span>
                  <span style={{ fontSize: '0.88rem', color: '#94a3b8', fontWeight: '700' }}>/ mes</span>
                </div>
                <div style={{ fontSize: '0.76rem', color: '#6ee7b7', fontWeight: '800' }}>
                  {billingCycle === 'annual' ? '$19 USD / año (2 meses gratis)' : 'o $19 USD / año (2 meses gratis)'}
                </div>
                <button
                  type="button"
                  onClick={() => openOnboarding('wizard')}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '0.75rem 1.1rem', borderRadius: '12px', fontWeight: '900', fontSize: '0.86rem' }}
                >
                  📲 Probar 30 Días Gratis Ahora
                </button>
              </div>
            </div>
          </div>

          {/* PAQUETES RECARGABLES POR OPERACIÓN (PAY-AS-YOU-GO / INCLUSO PARA PLAN GRATIS) */}
          <div
            className="glass-panel"
            style={{
              background: 'rgba(15, 23, 42, 0.82)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              padding: 'clamp(1.2rem, 3vw, 1.75rem)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.1rem' }}>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: '900', color: '#fde68a', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ⚡ RECARGAS PUNTUALES POR USO (SIN MENSUALIDAD FIJA)
                </span>
                <h3 style={{ fontSize: '1.18rem', fontWeight: '900', color: '#ffffff', margin: '0.2rem 0 0 0' }}>
                  ¿Estás en el Plan Gratis o necesitas más capacidad un mes puntual? Activa paquetes por operación:
                </h3>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1rem' }}>
              {[
                {
                  icon: '⚡',
                  title: 'Paquete "Cierre de Mes con IA"',
                  price: '$5 USD (Pago único)',
                  desc: 'Incluye 60 lecturas de IA para escanear las facturas del mes, conciliar el extracto bancario en segundos y conservar los soportes por 30 días.'
                },
                {
                  icon: '🗳️',
                  title: 'Paquete "Carta Consulta LPH Blindada"',
                  price: '$7 USD (Por consulta)',
                  desc: 'Habilita presupuestos en PDF con fotos, votación vinculante por alícuota y generación del Acta Oficial auditable con 3 años de respaldo.'
                },
                {
                  icon: '💬',
                  title: 'Recarga "+500 Chats IA + 2 GB Bóveda"',
                  price: '$9 USD (Recarga flexible)',
                  desc: 'Suma 500 respuestas adicionales del Agente IA en WhatsApp y 2 GB de almacenamiento histórico extra que no vencen a fin de mes.'
                }
              ].map((addon, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(6, 13, 24, 0.7)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    borderRadius: '12px',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: '800', color: '#ffffff', fontSize: '0.94rem' }}>
                      {addon.icon} {addon.title}
                    </span>
                    <span style={{ fontSize: '0.78rem', fontWeight: '900', color: '#34d399', background: 'rgba(16, 185, 129, 0.16)', padding: '0.2rem 0.55rem', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                      {addon.price}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.45 }}>
                    {addon.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section style={{ padding: 'clamp(3.5rem, 8vw, 6rem) 5%', background: 'linear-gradient(to bottom, var(--bg-main), #0a1120)', width: '100%', overflowX: 'clip' }}>
        <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 'clamp(1.25rem, 4vw, 3rem)' }}>
          
          <div className="glass-panel fade-in-up delay-2">
            <h3 style={{ fontSize: 'clamp(1.25rem, 1.05rem + 1vw, 1.75rem)', color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--accent-primary)' }}>🛡️</span> Para la Junta Directiva y Administración
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <BenefitItem text="Nuestros Agentes de IA crean tu condominio e historial desde tus archivos en segundos." />
              <BenefitItem text="Conciliación inteligente que identifica pagos por vivienda y escanea facturas con IA." />
              <BenefitItem text="Conecta en minutos con cientos de profesionales para resolver cualquier reparación." />
              <BenefitItem text="Control multimoneda en Dólares ($ USD) y Bolívares a tasa BCV automática." />
              <BenefitItem text="19 indicadores gerenciales (KPIs) para presentar cuentas impecables a la comunidad." />
            </ul>
          </div>

          <div className="glass-panel fade-in-up delay-3">
            <h3 style={{ fontSize: 'clamp(1.25rem, 1.05rem + 1vw, 1.75rem)', color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <span style={{ color: '#10b981' }}>🏘️</span> Para los Propietarios y Vecinos
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <BenefitItem text="Anuncia visitas a garita gratis o recibe alertas en vivo cuando lleguen tus invitados." />
              <BenefitItem text="Gestiona los teléfonos autorizados del portón viendo qué familiar registró cada número." />
              <BenefitItem text="Reporta pagos y averías desde el celular con total claridad y seguimiento." />
              <BenefitItem text="Reserva áreas comunes (Salón, Caney, Piscina, Canchas) sin choques de horarios." />
              <BenefitItem text="Participa en presupuestos y decisiones de tu comunidad con Cartas Consulta LPH." />
            </ul>
          </div>

        </div>
      </section>

      {/* CTA SECTION */}
      <section id="contacto" style={{ padding: 'clamp(3.5rem, 8vw, 6rem) 5%', borderTop: '1px solid var(--border-light)', width: '100%', overflowX: 'clip' }}>
        <div style={{ maxInlineSize: '640px', inlineSize: '100%', marginInline: 'auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: 'clamp(1.55rem, 1.2rem + 2vw, 2.4rem)', marginBottom: '0.75rem' }}>
              Empieza a Gestionar tu Condominio con IA Hoy Mismo
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.92rem, 0.86rem + 0.35vw, 1.05rem)', lineHeight: 1.6 }}>
              Activa tu comunidad gratis en un par de clics, sube tus archivos para que nuestros <strong>Agentes de IA carguen toda tu información por ti</strong>, o escríbenos abajo para acompañarte personalmente.
            </p>
            <div style={{ marginTop: '1.1rem', display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => openOnboarding('wizard')}
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  border: 'none',
                  padding: '0.85rem 1.4rem',
                  fontWeight: '900',
                  fontSize: '0.94rem',
                  whiteSpace: 'normal',
                  textAlign: 'center'
                }}
              >
                🚀 Activar mi Condominio Gratis
              </button>
              <button
                type="button"
                onClick={() => openOnboarding('ai_files')}
                className="btn btn-secondary"
                style={{
                  borderColor: 'rgba(56, 189, 248, 0.5)',
                  color: '#7dd3fc',
                  background: 'rgba(14, 165, 233, 0.14)',
                  padding: '0.85rem 1.3rem',
                  fontWeight: '800',
                  fontSize: '0.9rem',
                  whiteSpace: 'normal',
                  textAlign: 'center'
                }}
              >
                🤖 Que la IA arme todo con mis Archivos
              </button>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: '#030712', padding: '3rem 5% 4.8rem 5%', borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
          <img src="/logo-iacondo.png" alt="Logo IA Condo" style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
          <span style={{ color: 'white' }}>IACONDO<span style={{ color: 'var(--accent-primary)' }}>.COM</span></span>
        </div>
        <p style={{ marginBottom: '0.35rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.92rem' }}>
          © {new Date().getFullYear()} SOLUCIONES DIGITALES CREAPPTIVAS C.A. — Todos los derechos reservados.
        </p>
        <p style={{ marginBottom: '1.25rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          RIF: <strong style={{ color: '#cbd5e1' }}>J508901061</strong>
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', fontSize: '0.9rem', flexWrap: 'wrap' }}>
          <a href="mailto:hola@iacondo.com" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>📧 hola@iacondo.com</a>
          <a href="mailto:soporte@iacondo.com" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>🛠️ soporte@iacondo.com</a>
          <a href="https://app.iacondo.com/demo" style={{ color: '#7dd3fc', fontWeight: '800', textDecoration: 'none' }}>👀 Ver Demo</a>
          <a href="https://app.iacondo.com/login" style={{ color: '#e2e8f0', fontWeight: '700', textDecoration: 'none' }}>🔐 Iniciar Sesión</a>
          <a href="#tutoriales" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>🎥 Tutoriales</a>
          <a href="#planes" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>💎 Precios</a>
          <a href="#contacto" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>💬 Contacto</a>
          <button
            type="button"
            onClick={() => openOnboarding('wizard')}
            style={{ background: 'none', border: 'none', color: '#34d399', fontWeight: '800', cursor: 'pointer', fontSize: '0.9rem' }}
          >
            Empezar Gratis
          </button>
        </div>
      </footer>

      <WhatsAppFloatingButton />

      {showOnboardingModal && (
        <WebsiteOnboardingModal
          initialMode={onboardingInitialMode}
          onClose={() => setShowOnboardingModal(false)}
        />
      )}
    </div>
  );
}

// Subcomponents
function FeatureCard({ icon, badge, title, desc, highlights = [] }) {
  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.9rem' }}>
          <span style={{ fontSize: '2.35rem', lineHeight: 1 }}>{icon}</span>
          {badge && (
            <span style={{
              fontSize: '0.68rem',
              fontWeight: '800',
              padding: '0.24rem 0.65rem',
              borderRadius: '999px',
              background: 'rgba(14, 165, 233, 0.14)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#38bdf8',
              letterSpacing: '0.4px'
            }}>
              {badge}
            </span>
          )}
        </div>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '0.65rem', color: '#ffffff', fontWeight: '800' }}>{title}</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.6, marginBottom: '1rem' }}>{desc}</p>
      </div>

      {highlights.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          {highlights.map((item, idx) => (
            <span
              key={idx}
              style={{
                fontSize: '0.73rem',
                fontWeight: '700',
                color: '#cbd5e1',
                background: 'rgba(15, 23, 42, 0.75)',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '0.22rem 0.55rem',
                borderRadius: '8px'
              }}
            >
              ✓ {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function BenefitItem({ text }) {
  return (
    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem', minWidth: 0 }}>
      <span style={{ color: '#10b981', marginTop: '2px', flexShrink: 0, fontWeight: '900' }}>✓</span>
      <span style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.9rem, 0.85rem + 0.3vw, 1.05rem)', minWidth: 0 }}>{text}</span>
    </li>
  );
}

function WebsiteOnboardingModal({ initialMode = 'wizard', onClose }) {
  const [modalMode, setModalMode] = useState(initialMode === 'ai_files' ? 'ai_files' : 'wizard'); // 'wizard' | 'ai_files'
  const [step, setStep] = useState(1);
  const [condoName, setCondoName] = useState('');
  const [unitType, setUnitType] = useState('Casa');
  const [totalUnits, setTotalUnits] = useState('24');
  const [userRoleType, setUserRoleType] = useState('board_and_owner'); // 'board_and_owner' | 'admin_only' | 'owner_only'
  const [ownerUnitNumber, setOwnerUnitNumber] = useState('1');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [billingMethod, setBillingMethod] = useState('fixed'); // 'fixed' | 'alicuota' | 'equal'
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [quotaUSD, setQuotaUSD] = useState('25');
  const [selectedBanks, setSelectedBanks] = useState(['banesco', 'efectivo_usd']);
  const [selectedAreas, setSelectedAreas] = useState(['salon', 'parrillera']);
  const [accessControlType, setAccessControlType] = useState('both');

  const toggleBank = (id) => {
    setSelectedBanks(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleArea = (id) => {
    setSelectedAreas(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const buildLaunchAppUrl = (useAiBuilder = false) => {
    const cleanUnits = Math.min(300, Math.max(2, parseInt(totalUnits, 10) || 24));
    const hasAccess = accessControlType !== 'none';
    const initialView = useAiBuilder ? 'admin' : (userRoleType === 'admin_only' ? 'admin' : 'owner');
    const params = new URLSearchParams({
      demo: '1',
      onboarding: '1',
      condo: (condoName || 'Mi Condominio').trim(),
      units: String(cleanUnits),
      type: unitType,
      access: hasAccess ? '1' : '0',
      quota: String(Number(quotaUSD) || 25),
      client: (clientName || '').trim(),
      email: (clientEmail || '').trim(),
      phone: (clientPhone || '').trim(),
      ownerUnit: String(ownerUnitNumber || 1),
      roleType: userRoleType,
      billing: billingMethod,
      currency: baseCurrency,
      banks: selectedBanks.join(','),
      areas: selectedAreas.join(','),
      view: initialView
    });
    if (useAiBuilder) {
      params.set('aiBuilder', '1');
    }
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const targetRoute = useAiBuilder ? '/admin/inicio' : '/demo';
    const baseApp = isLocal ? `http://localhost:5173${targetRoute}` : `https://app.iacondo.com${targetRoute}`;
    return `${baseApp}?${params.toString()}`;
  };

  const handleLaunchAiFilesMode = (e) => {
    e.preventDefault();
    if (!condoName.trim()) {
      alert('Ingresa el nombre de tu condominio o comunidad para crear tu espacio.');
      return;
    }
    const syncPayload = {
      condoName: condoName || 'Nuevo Condominio',
      clientName: clientName || 'Usuario Carga Masiva IA',
      email: clientEmail || '',
      phone: clientPhone || '',
      units: totalUnits || '',
      unitType: unitType || 'Apartamento',
      onboardingMode: 'ai_files',
      communityRole: userRoleType === 'owner_only' ? 'vecino' : 'junta'
    };
    try {
      fetch(`${API_BASE}/api/iacondo-panel/public-funnel-sync`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(syncPayload)
      }).catch(() => {});

      fetch(`${API_BASE}/api/public/contact`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: clientName || 'Usuario Carga Masiva IA',
          email: clientEmail || 'alta@iacondo.com',
          phone: clientPhone || '',
          condominium: condoName || 'Nuevo Condominio',
          message: `ALTA GRATIS CON CARGA MASIVA DE ARCHIVOS IA: ${condoName}`
        })
      }).catch(() => {});
    } catch (err) {}

    window.location.href = buildLaunchAppUrl(true);
  };

  const handleLaunchNow = async (e) => {
    e.preventDefault();
    const bankNames = ONBOARDING_BANKS.filter(b => selectedBanks.includes(b.id)).map(b => b.name).join(', ');
    const areaNames = ONBOARDING_AREAS.filter(a => selectedAreas.includes(a.id)).map(a => a.name).join(', ');
    const roleLabel =
      userRoleType === 'board_and_owner'
        ? `Junta y Propietario (${unitType} ${ownerUnitNumber})`
        : userRoleType === 'admin_only'
        ? 'Solo Junta / Administrador'
        : `Propietario (${unitType} ${ownerUnitNumber})`;

    // Sincronizar automáticamente con el Túnel PLG de panel.iacondo.com (Etapa 4: Instalado • 30d IA Gratis) y contacto
    try {
      fetch(`${API_BASE}/api/iacondo-panel/public-funnel-sync`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          condoName: condoName || 'Nuevo Condominio',
          clientName: clientName || 'Nuevo Usuario Alta Web',
          email: clientEmail || '',
          phone: clientPhone || '',
          units: totalUnits,
          unitType,
          hasAccessControl: accessControlType === 'none' ? 'No' : 'Sí (Portón / Garita)',
          reservableAreas: areaNames,
          communityRole: userRoleType === 'owner_only' ? 'vecino' : 'junta',
          onboardingMode: 'wizard',
          notes: `Rol: ${roleLabel} | Cobro: ${billingMethod} (${baseCurrency}) | Bancos: ${bankNames || 'Por definir'} | Áreas: ${areaNames || 'Por definir'}`
        })
      }).catch(() => {});

      fetch(`${API_BASE}/api/public/contact`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: clientName || 'Nuevo Usuario Alta Web',
          email: clientEmail || 'alta@iacondo.com',
          phone: clientPhone || '',
          condominium: condoName || 'Nuevo Condominio',
          message: `ACTIVACIÓN GRATIS + 30D IA DESDE WEB: ${totalUnits} ${unitType}s | Rol: ${roleLabel} | Cobro: ${billingMethod} (${baseCurrency}) | Bancos: ${bankNames} | Áreas: ${areaNames} | Acceso: ${accessControlType}`
        })
      }).catch(() => {});
    } catch (err) {}

    window.location.href = buildLaunchAppUrl(false);
  };

  const whatsappDirectUploadUrl =
    'https://wa.me/584222537239?text=' +
    encodeURIComponent(
      `Hola Sofía, quiero instalar IACondo GRATIS para *${condoName || 'mi condominio'}* y enviarles nuestros archivos (Excel, extractos bancarios y facturas) para que configuren nuestro condominio e históricos.`
    );

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 13, 24, 0.88)',
        backdropFilter: 'blur(8px)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        overflowY: 'auto'
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#0f172a',
          border: '1.5px solid rgba(56, 189, 248, 0.45)',
          borderRadius: '20px',
          maxWidth: '680px',
          width: '100%',
          padding: 'clamp(1.25rem, 4vw, 2rem)',
          color: '#f8fafc',
          boxShadow: '0 25px 60px rgba(0,0,0,0.75)',
          maxHeight: '92dvh',
          overflowY: 'auto'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
          <div>
            <span style={{ fontSize: '0.72rem', fontWeight: '900', color: '#34d399', letterSpacing: '0.4px' }}>
              ✨ EMPIEZA GRATIS EN SEGUNDOS • INCLUYE 30 DÍAS DE REGALO CON IA PREMIUM
            </span>
            <h3 style={{ margin: '0.2rem 0 0 0', fontSize: '1.3rem', fontWeight: '900', color: '#ffffff' }}>
              Activa la Inteligencia Artificial en tu Condominio
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.4rem', cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>

        {/* Selector de Modo: Subir Archivos con IA en Segundos vs Paso a Paso */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.55rem', marginBottom: '1.2rem' }}>
          <button
            type="button"
            onClick={() => setModalMode('ai_files')}
            style={{
              padding: '0.75rem 0.9rem',
              borderRadius: '12px',
              border: modalMode === 'ai_files' ? '2px solid #38bdf8' : '1px solid rgba(255,255,255,0.12)',
              background: modalMode === 'ai_files' ? 'rgba(14, 165, 233, 0.18)' : '#1e293b',
              color: '#ffffff',
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            <div style={{ fontWeight: '900', fontSize: '0.86rem', color: modalMode === 'ai_files' ? '#7dd3fc' : '#ffffff' }}>
              📂 Subir mis Archivos con IA (En Segundos)
            </div>
            <div style={{ fontSize: '0.73rem', color: '#cbd5e1', marginTop: '0.18rem' }}>
              Sube tus Excels, extractos y facturas: la IA arma el condominio e históricos.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setModalMode('wizard')}
            style={{
              padding: '0.75rem 0.9rem',
              borderRadius: '12px',
              border: modalMode === 'wizard' ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
              background: modalMode === 'wizard' ? 'rgba(16, 185, 129, 0.16)' : '#1e293b',
              color: '#ffffff',
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            <div style={{ fontWeight: '900', fontSize: '0.86rem', color: modalMode === 'wizard' ? '#6ee7b7' : '#ffffff' }}>
              🛠️ Configuración Guiada desde Cero (2 min)
            </div>
            <div style={{ fontSize: '0.73rem', color: '#cbd5e1', marginTop: '0.18rem' }}>
              Configura propiedades, bancos y áreas comunes en 4 pasos simples.
            </div>
          </button>
        </div>

        {modalMode === 'ai_files' ? (
          <form onSubmit={handleLaunchAiFilesMode} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.14), rgba(16, 185, 129, 0.14))',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              borderRadius: '14px',
              padding: '1rem 1.1rem'
            }}>
              <div style={{ fontSize: '0.88rem', fontWeight: '900', color: '#7dd3fc', marginBottom: '0.35rem' }}>
                ⚡ Constructor Automático de Condominio e Históricos con IA
              </div>
              <p style={{ margin: 0, fontSize: '0.83rem', color: '#e2e8f0', lineHeight: 1.5 }}>
                Indica el nombre de tu comunidad y entra directo al <strong>Cargador Masivo IA</strong>. Podrás arrastrar todos tus archivos juntos (<strong>cuadros de Excel, estados de cuenta en PDF/CSV, recibos anteriores y fotos de facturas</strong>) para que Sofía IA ordene todo y configure tu condominio e historial en segundos.
              </p>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '800', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                🏘️ Nombre de tu Condominio o Comunidad *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Conjunto Residencial Los Naranjos"
                value={condoName}
                onChange={e => setCondoName(e.target.value)}
                style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', background: '#1e293b', border: '1.5px solid #38bdf8', color: '#fff', fontSize: '0.95rem' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.8rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  👤 Tu Nombre (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej: Ing. Roberto Méndez"
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.9rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  📱 Tu WhatsApp (Opcional, para soporte)
                </label>
                <input
                  type="tel"
                  placeholder="Ej: 0414-1234567"
                  value={clientPhone}
                  onChange={e => setClientPhone(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '0.95rem 1.4rem',
                fontSize: '0.96rem',
                fontWeight: '900',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                border: 'none',
                borderRadius: '12px',
                whiteSpace: 'normal',
                textAlign: 'center'
              }}
            >
              🤖 Entrar y que la IA arme mi Condominio con mis Archivos →
            </button>

            <a
              href={whatsappDirectUploadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{
                width: '100%',
                padding: '0.8rem 1.2rem',
                fontSize: '0.86rem',
                fontWeight: '800',
                borderColor: 'rgba(37, 211, 102, 0.5)',
                color: '#6ee7b7',
                background: 'rgba(6, 13, 24, 0.65)',
                borderRadius: '12px',
                whiteSpace: 'normal',
                textAlign: 'center'
              }}
            >
              💬 O enviarles mis archivos por WhatsApp para que el equipo lo arme
            </a>
          </form>
        ) : (
          <>
            {/* Barra de progreso */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem', marginBottom: '1.35rem' }}>
              {[1, 2, 3, 4].map(n => (
                <div
                  key={n}
                  style={{
                    height: '6px',
                    borderRadius: '999px',
                    background: n <= step ? 'linear-gradient(90deg, #38bdf8, #10b981)' : 'rgba(255,255,255,0.1)'
                  }}
                />
              ))}
            </div>

            <form onSubmit={handleLaunchNow} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {step === 1 && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                  🏘️ Nombre de tu Condominio, Urbanización o Comunidad *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Conjunto Residencial Los Naranjos"
                  value={condoName}
                  onChange={e => setCondoName(e.target.value)}
                  style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.95rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                    Tipo de Propiedades
                  </label>
                  <select
                    value={unitType}
                    onChange={e => setUnitType(e.target.value)}
                    style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.95rem' }}
                  >
                    <option value="Casa">🏡 Casas / Villas / Townhouses</option>
                    <option value="Apto">🏢 Apartamentos / Inmuebles</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.4rem' }}>
                    Número Total de Propiedades *
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="300"
                    required
                    value={totalUnits}
                    onChange={e => setTotalUnits(e.target.value)}
                    style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.95rem' }}
                  />
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                    👤 Tu Nombre y Apellido *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Ing. Roberto Méndez"
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.92rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                    📱 Tu WhatsApp (Para Soporte) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ej: 0414-1234567"
                    value={clientPhone}
                    onChange={e => setClientPhone(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.92rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  ✉️ Correo Electrónico
                </label>
                <input
                  type="email"
                  placeholder="tu@correo.com"
                  value={clientEmail}
                  onChange={e => setClientEmail(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.92rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '800', color: '#38bdf8', marginBottom: '0.45rem' }}>
                  🔄 ¿Cuál es tu rol en la comunidad? (Habilita el cambio de pantalla)
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {[
                    {
                      id: 'board_and_owner',
                      title: '🔄 Soy de la Junta y también Propietario',
                      sub: 'Habilita el botón para cambiar entre Vista Junta Directiva y Vista Propietario.'
                    },
                    {
                      id: 'admin_only',
                      title: '🛡️ Soy solo Administrador / Junta Externa',
                      sub: 'Muestra únicamente el Panel Administrativo sin vista de vecino.'
                    },
                    {
                      id: 'owner_only',
                      title: '🏡 Soy Propietario / Vecino',
                      sub: 'Quiero explorar la experiencia de vecino y compartirla con mi Junta.'
                    }
                  ].map(opt => (
                    <div
                      key={opt.id}
                      onClick={() => setUserRoleType(opt.id)}
                      style={{
                        padding: '0.75rem 0.9rem',
                        borderRadius: '12px',
                        border: userRoleType === opt.id ? '2px solid #38bdf8' : '1px solid rgba(255,255,255,0.12)',
                        background: userRoleType === opt.id ? 'rgba(14, 165, 233, 0.16)' : '#1e293b',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ fontWeight: '800', fontSize: '0.88rem', color: '#ffffff' }}>{opt.title}</div>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.15rem' }}>{opt.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '800', color: '#cbd5e1', marginBottom: '0.45rem' }}>
                  💳 ¿Cómo se calculan los cobros mensuales?
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.55rem' }}>
                  {[
                    { id: 'fixed', label: '💵 Monto Fijo Mensual', desc: 'Todos pagan la misma cuota fija' },
                    { id: 'alicuota', label: '📐 Por Alícuota (%)', desc: 'Gastos según % de cada inmueble' },
                    { id: 'equal', label: '⚖️ Partes Iguales', desc: 'Gastos del mes entre N° de inmuebles' }
                  ].map(m => (
                    <div
                      key={m.id}
                      onClick={() => setBillingMethod(m.id)}
                      style={{
                        padding: '0.7rem',
                        borderRadius: '12px',
                        border: billingMethod === m.id ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
                        background: billingMethod === m.id ? 'rgba(16, 185, 129, 0.15)' : '#1e293b',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ fontWeight: '800', fontSize: '0.84rem', color: '#fff' }}>{m.label}</div>
                      <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '0.15rem' }}>{m.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                    Moneda Principal
                  </label>
                  <select
                    value={baseCurrency}
                    onChange={e => setBaseCurrency(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.9rem' }}
                  >
                    <option value="USD">💵 Dólares ($ USD / Tasa BCV)</option>
                    <option value="VES">🇻🇪 Bolívares (Bs)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                    Cuota Estimada ($ USD)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={quotaUSD}
                    onChange={e => setQuotaUSD(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '800', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  🏦 ¿Qué banco(s) o cajas utiliza la comunidad?
                </label>
                <p style={{ fontSize: '0.75rem', color: '#fbbf24', margin: '0 0 0.55rem 0' }}>
                  💡 Solo selecciona el banco ahora. El número de cuenta se te solicitará más adelante cuando vayas a registrar gastos o facturas.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.45rem' }}>
                  {ONBOARDING_BANKS.map(b => {
                    const active = selectedBanks.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleBank(b.id)}
                        style={{
                          padding: '0.55rem 0.7rem',
                          borderRadius: '10px',
                          border: active ? '2px solid #38bdf8' : '1px solid rgba(255,255,255,0.12)',
                          background: active ? 'rgba(14, 165, 233, 0.18)' : '#1e293b',
                          color: '#fff',
                          fontWeight: '700',
                          fontSize: '0.78rem',
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        {active ? '✓ ' : '+ '} {b.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '800', color: '#cbd5e1', marginBottom: '0.45rem' }}>
                  🏊 Selecciona las Áreas Comunes para gestionar reservas:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '0.45rem' }}>
                  {ONBOARDING_AREAS.map(a => {
                    const active = selectedAreas.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => toggleArea(a.id)}
                        style={{
                          padding: '0.6rem 0.75rem',
                          borderRadius: '10px',
                          border: active ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
                          background: active ? 'rgba(16, 185, 129, 0.18)' : '#1e293b',
                          color: '#fff',
                          fontWeight: '700',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        {active ? '✓ ' : ''} {a.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '800', color: '#cbd5e1', marginBottom: '0.45rem' }}>
                  🚪 ¿Cuentan con Garita de Vigilancia o Portón Eléctrico?
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.5rem' }}>
                  {[
                    { id: 'both', label: '🛡️ Garita + Portón Telefónico GSM' },
                    { id: 'garita', label: '👮 Solo Garita de Vigilancia' },
                    { id: 'porton', label: '📱 Solo Portón Telefónico GSM' },
                    { id: 'none', label: '🏢 Sin control de acceso físico' }
                  ].map(ac => (
                    <button
                      key={ac.id}
                      type="button"
                      onClick={() => setAccessControlType(ac.id)}
                      style={{
                        padding: '0.65rem 0.75rem',
                        borderRadius: '10px',
                        border: accessControlType === ac.id ? '2px solid #38bdf8' : '1px solid rgba(255,255,255,0.12)',
                        background: accessControlType === ac.id ? 'rgba(14, 165, 233, 0.18)' : '#1e293b',
                        color: '#fff',
                        fontWeight: '700',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      {ac.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem' }}>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                className="btn btn-secondary"
                style={{ padding: '0.75rem 1.2rem', fontSize: '0.88rem' }}
              >
                ← Anterior
              </button>
            ) : <div />}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 1 && !condoName.trim()) {
                    alert('Ingresa el nombre de tu comunidad o condominio.');
                    return;
                  }
                  if (step === 2 && (!clientName.trim() || !clientPhone.trim())) {
                    alert('Ingresa tu nombre y WhatsApp para que nuestro Equipo de Soporte pueda asistirte.');
                    return;
                  }
                  setStep(s => s + 1);
                }}
                className="btn btn-primary"
                style={{ padding: '0.75rem 1.5rem', fontSize: '0.92rem', fontWeight: '800' }}
              >
                Siguiente Paso →
              </button>
            ) : (
              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  padding: '0.85rem 1.4rem',
                  fontSize: '0.92rem',
                  fontWeight: '900',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  border: 'none',
                  whiteSpace: 'normal',
                  textAlign: 'center',
                  flex: '1 1 220px'
                }}
              >
                🚀 Activar mi Condominio Gratis Ahora
              </button>
            )}
          </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    condominium: '',
    message: ''
  });
  const [submittedData, setSubmittedData] = useState(null);
  const [status, setStatus] = useState('idle');

  const getWhatsAppLink = (data) => {
    const d = data || formData;
    const text =
      `Hola Sofía, mi nombre es *${d.name || ''}*${d.condominium ? ` de la comunidad *${d.condominium}*` : ''}.\n` +
      `Vengo de la página web iacondo.com${d.message ? ` (${d.message})` : ''} y me gustaría conversar contigo sobre IA Condo.`;
    return `https://wa.me/584222537239?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    const payload = {
      ...formData,
      message: (formData.message || '').trim() || `Solicitud de información y puesta en marcha para ${formData.condominium || 'mi comunidad'}.`
    };
    setSubmittedData(payload);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', phone: '', condominium: '', message: '' });
      } else {
        const fallbackRes = await fetch(`${API_BASE}/api/public/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (fallbackRes.ok) {
          setStatus('success');
          setFormData({ name: '', email: '', phone: '', condominium: '', message: '' });
        } else {
          setStatus('error');
        }
      }
    } catch (error) {
      console.error('Error enviando formulario:', error);
      setStatus('error');
    }
  };

  if (status === 'success') {
    const activeData = submittedData || formData;
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '2.5rem 1.75rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🤖✨</div>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.6rem', color: 'white' }}>
          ¡Solicitud Recibida! Sofía y el Equipo de Soporte ya te están atendiendo
        </h3>
        <p style={{ color: 'var(--text-secondary)', maxInlineSize: '520px', margin: '0 auto 1.35rem auto', lineHeight: 1.6, fontSize: '0.96rem' }}>
          Hemos registrado tus datos de contacto y <strong>Sofía IA</strong> te ha enviado un correo a <strong>{activeData.email}</strong> para acompañarte en la configuración de tu comunidad con Visión Junta Directiva y Visión Propietario.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', alignItems: 'center' }}>
          <a 
            href={getWhatsAppLink(activeData)} 
            target="_blank" 
            rel="noopener noreferrer"
            className="btn btn-primary"
            style={{ 
              background: '#25D366', 
              borderColor: '#25D366', 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.6rem', 
              padding: '0.9rem 1.6rem',
              color: 'white',
              textDecoration: 'none',
              fontWeight: '800',
              borderRadius: '10px',
              fontSize: '0.95rem',
              whiteSpace: 'normal',
              textAlign: 'center',
              boxShadow: '0 8px 20px rgba(37, 211, 102, 0.3)'
            }}
          >
            <span>💬</span> Continuar con Soporte por WhatsApp Ahora
          </a>
          <button 
            type="button"
            onClick={() => {
              setSubmittedData(null);
              setStatus('idle');
            }} 
            className="btn btn-secondary" 
            style={{ marginTop: '0.25rem', fontSize: '0.85rem', padding: '0.5rem 1rem' }}
          >
            Enviar otra consulta
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="glass-panel" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {status === 'error' && (
        <div role="alert" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#f87171', padding: '1rem', borderRadius: '8px', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center', textAlign: 'center' }}>
          <span>Hubo un inconveniente temporal con el servidor de correo. Puedes continuar directamente con Sofía por WhatsApp con tus datos ya cargados:</span>
          <a 
            href={getWhatsAppLink(formData)} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ background: '#25D366', color: 'white', padding: '0.6rem 1.2rem', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <span>💬</span> Hablar con Sofía por WhatsApp
          </a>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
        <div>
          <label htmlFor="contact-name" style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Nombre Completo *</label>
          <input 
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Ej: Carlos Pérez"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            style={{ inlineSize: '100%', padding: '0.8rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'white', fontSize: '0.95rem' }} 
          />
        </div>
        <div>
          <label htmlFor="contact-email" style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Correo Electrónico *</label>
          <input 
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@correo.com"
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
            style={{ inlineSize: '100%', padding: '0.8rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'white', fontSize: '0.95rem' }} 
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
        <div>
          <label htmlFor="contact-phone" style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Teléfono / WhatsApp *</label>
          <input 
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="Ej: 0414-1234567"
            value={formData.phone}
            onChange={e => setFormData({...formData, phone: e.target.value})}
            style={{ inlineSize: '100%', padding: '0.8rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'white', fontSize: '0.95rem' }} 
          />
        </div>
        <div>
          <label htmlFor="contact-condominium" style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Nombre de tu Comunidad / Condominio</label>
          <input 
            id="contact-condominium"
            name="condominium"
            type="text"
            autoComplete="organization"
            placeholder="Ej: Conjunto Residencial Los Naranjos"
            value={formData.condominium}
            onChange={e => setFormData({...formData, condominium: e.target.value})}
            style={{ inlineSize: '100%', padding: '0.8rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'white', fontSize: '0.95rem' }} 
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Mensaje o Consulta (Opcional)</label>
        <textarea 
          id="contact-message"
          name="message"
          rows="3"
          placeholder="Cuéntanos sobre tu comunidad (cantidad aproximada de propiedades, bancos que utilizan, si cuentan con garita o portón, etc.)..."
          value={formData.message}
          onChange={e => setFormData({...formData, message: e.target.value})}
          style={{ inlineSize: '100%', padding: '0.8rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', color: 'white', fontFamily: 'inherit', fontSize: '0.95rem' }} 
        ></textarea>
      </div>

      <button type="submit" disabled={status === 'loading'} className="btn btn-primary" style={{ padding: '0.95rem 1rem', fontSize: 'clamp(0.9rem, 0.84rem + 0.4vw, 1.05rem)', marginTop: '0.4rem', fontWeight: '800', whiteSpace: 'normal', textAlign: 'center', width: '100%' }}>
        {status === 'loading' ? 'Conectando con Sofía IA...' : 'Solicitar Asesoría con Sofía IA y Soporte'}
      </button>
    </form>
  );
}

function WhatsAppFloatingButton() {
  const whatsappUrl =
    'https://wa.me/584222537239?text=' +
    encodeURIComponent(
      'Hola Sofía, vengo de la página web iacondo.com y me gustaría activar IA Condo en mi comunidad.'
    );

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Comunicarse por WhatsApp con IA Condo"
      className="wa-floating-btn"
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.126.556 4.122 1.527 5.854l-1.527 5.576 5.714-1.499c1.682.893 3.597 1.402 5.631 1.402 6.627 0 12-5.373 12-12 0-6.627-5.373-12-12-12z" />
      </svg>
      <span>Soporte WhatsApp</span>
    </a>
  );
}

export default App;
