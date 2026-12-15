import React, { useMemo, useState } from 'react';
import './PricingSection.css';

const PLAN_META = {
  gratis: { id: 'gratis', label: '🌱 Comunidad Gratis', short: '🌱 Gratis' },
  vecino: { id: 'vecino', label: '🙋‍♂️ Vecino IA Plus', short: '🙋‍♂️ Vecino IA' },
  admin: { id: 'admin', label: '🏛️ Condominio IA Admin', short: '🏛️ Junta Admin' },
  total: { id: 'total', label: '💎 Condominio IA Total', short: '💎 IA Total' }
};

const ECOSYSTEM_CAPABILITIES = [
  {
    id: 'profesional-cercano',
    icon: '🤝',
    title: 'Profesional Cercano',
    desc: 'Conexión directa con cientos de proveedores verificados, valoraciones, trabajos previos, chat privado con respaldo y presupuestos en la App.',
    tag: 'Incluido GRATIS',
    tone: 'free',
    plans: ['gratis', 'admin', 'total'],
    extraNote: 'Disponible también en la App para todos los vecinos de la comunidad.'
  },
  {
    id: 'voto-digital',
    icon: '🗳️',
    title: 'Voto Digital y Cartas Consulta',
    desc: 'Sondeos y votación vinculante de vecinos para aprobar o rechazar presupuestos de mejoras y reparaciones.',
    tag: 'Incluido GRATIS',
    tone: 'free',
    plans: ['gratis', 'admin', 'total']
  },
  {
    id: 'garita-movil',
    icon: '📷',
    title: 'Garita Móvil + Escáner Cédula/Placa',
    desc: '3 tipos de pases (Frecuentes/Portón SMS, Invitados QR donde vigilancia escanea cédula y placa una sola vez, y Deliverys/Técnicos) desde cualquier celular sin cuadernos.',
    tag: 'Incluido GRATIS en App',
    tone: 'free',
    plans: ['gratis', 'admin', 'total']
  },
  {
    id: 'reservas-areas',
    icon: '🎾',
    title: 'Reserva de Áreas Comunes en 1 Clic',
    desc: 'Calendario en vivo para Salón de Fiestas, canchas, gimnasio, piscina o caney. Gratis desde la App y por notas de voz en planes con WhatsApp IA.',
    tag: 'GRATIS App · Voz IA',
    tone: 'hybrid',
    plans: ['gratis', 'vecino', 'admin', 'total']
  },
  {
    id: 'inmuebles-inquilinos',
    icon: '🏘️',
    title: 'Inmuebles, Alícuotas e Inquilinos',
    desc: 'Gestión de casas/apartamentos, contactos de emergencia y autorización de pareja, hijos o inquilinos eligiendo qué permisos tiene cada uno.',
    tag: 'Incluido GRATIS',
    tone: 'free',
    plans: ['gratis', 'admin', 'total']
  },
  {
    id: 'tramites-solicitudes',
    icon: '📋',
    title: 'Trámites y Solicitudes',
    desc: 'Cartas de residencia, solvencias, avisos de mudanzas, obras y Cartas Poder desde la App o directo por WhatsApp IA.',
    tag: 'GRATIS App · WhatsApp IA',
    tone: 'hybrid',
    plans: ['gratis', 'vecino', 'admin', 'total']
  },
  {
    id: 'contabilidad-bcv',
    icon: '📊',
    title: 'Contabilidad BCV + Subida de Extracto',
    desc: 'Recibos multimoneda USD/Bs BCV, solvencia, hasta 2 cuentas y 1 año de archivo en Plan Gratis (cuentas ilimitadas y 5 años en planes IA).',
    tag: 'Incluido GRATIS',
    tone: 'free',
    plans: ['gratis', 'admin', 'total']
  },
  {
    id: 'alertas-delivery',
    icon: '🔔',
    title: 'Alertas en Vivo de Delivery y Visitas',
    desc: 'Notificación instantánea al celular del vecino en el segundo en que su delivery, encomienda o invitado cruza la garita.',
    tag: 'PLAN IA',
    tone: 'ia',
    plans: ['vecino', 'total']
  },
  {
    id: 'whatsapp-voz-ia',
    icon: '🤖',
    title: 'Agente de IA 24/7 en WhatsApp por Voz',
    desc: 'Hablar directo por texto, foto o nota de voz para pedir pases, reportar pagos, consultar saldo o reservar canchas las 24h los 365 días.',
    tag: 'PLAN IA',
    tone: 'ia',
    plans: ['vecino', 'total']
  },
  {
    id: 'conciliacion-ia',
    icon: '🧠',
    title: 'Conciliación Bancaria con IA por Casa',
    desc: 'Al subir el extracto del banco, la IA detecta y sugiere automáticamente a qué vivienda pertenece cada pago + Escáner IA de Facturas + Cuentas ilimitadas + 5 años de historial.',
    tag: 'PLAN IA',
    tone: 'ia',
    plans: ['admin', 'total']
  }
];

const COMPARISON_CATEGORIES = [
  {
    id: 'cat-a',
    title: '📊 Categoría A: Contabilidad, Bancos e Históricos',
    rows: [
      {
        label: 'Cuentas y cajas bancarias (Bs, USD, Zelle, Efectivo)',
        gratis: { text: 'Hasta 2 cuentas', tone: 'muted' },
        vecino: { text: 'Según su comunidad', tone: 'muted' },
        admin: { text: '✓ Ilimitadas', tone: 'indigo' },
        total: { text: '✓ Ilimitadas', tone: 'ia' }
      },
      {
        label: 'Archivo histórico de recibos y comprobantes',
        gratis: { text: '1 año', tone: 'muted' },
        vecino: { text: 'Historial de su vivienda', tone: 'muted' },
        admin: { text: '✓ Hasta 5 años', tone: 'indigo' },
        total: { text: '✓ Hasta 5 años', tone: 'ia' }
      },
      {
        label: 'Extracto bancario y conciliación de pagos',
        gratis: { text: 'Subida y conciliación manual', tone: 'muted' },
        vecino: { text: 'Pago Móvil BCV 1 toque + lectura IA', tone: 'cyan' },
        admin: { text: '🧠 Sugerencia IA por casa', tone: 'indigo' },
        total: { text: '🧠 Sugerencia IA por casa', tone: 'ia' }
      },
      {
        label: 'Escáner IA de Facturas y auditoría BCV',
        gratis: { text: '✕ (30 días de prueba)', tone: 'no' },
        vecino: { text: 'Lectura IA de tus soportes', tone: 'cyan' },
        admin: { text: '✓ Incluido', tone: 'indigo' },
        total: { text: '✓ Incluido', tone: 'ia' }
      }
    ]
  },
  {
    id: 'cat-b',
    title: '📷 Categoría B: Control de Accesos y Garita Móvil',
    rows: [
      {
        label: 'Pases QR, Frecuentes/Portón SMS y Deliverys en App',
        gratis: { text: '✓ Gratis en App', tone: 'yes' },
        vecino: { text: '✓ App + WhatsApp IA', tone: 'cyan' },
        admin: { text: '✓ Gratis en App', tone: 'yes' },
        total: { text: '✓ App + WhatsApp IA (Todos)', tone: 'ia' }
      },
      {
        label: 'Escáner único de cédula y placa en Garita Móvil',
        gratis: { text: '✓ Incluido Gratis', tone: 'yes' },
        vecino: { text: 'Operado por vigilancia', tone: 'muted' },
        admin: { text: '✓ Incluido Gratis', tone: 'yes' },
        total: { text: '✓ Incluido Gratis', tone: 'yes' }
      },
      {
        label: '🔔 Notificación instantánea al llegar delivery/visita',
        gratis: { text: '30 días de regalo', tone: 'muted' },
        vecino: { text: '✓ Activo en tu vivienda', tone: 'cyan' },
        admin: { text: 'Opcional por vecino', tone: 'muted' },
        total: { text: '✓ Activo para TODOS', tone: 'ia' }
      }
    ]
  },
  {
    id: 'cat-c',
    title: '🤖 Categoría C: Inteligencia Artificial en WhatsApp 24/7',
    rows: [
      {
        label: 'Agente IA por notas de voz, fotos y texto para vecinos',
        gratis: { text: '30 días de regalo', tone: 'muted' },
        vecino: { text: '✓ 24/7 en tu vivienda', tone: 'cyan' },
        admin: { text: 'Opcional por vecino', tone: 'muted' },
        total: { text: '✓ 24/7 TODOS los vecinos', tone: 'ia' }
      },
      {
        label: 'Agente Ejecutivo IA para Junta y despacho a proveedores',
        gratis: { text: '30 días de regalo', tone: 'muted' },
        vecino: { text: '✕', tone: 'no' },
        admin: { text: '✓ Incluido para la Junta', tone: 'indigo' },
        total: { text: '✓ Incluido + Prioritario', tone: 'ia' }
      }
    ]
  },
  {
    id: 'cat-d',
    title: '🤝 Categoría D: Comunidad, Reparaciones y Espacios',
    rows: [
      {
        label: '🤝 Profesional Cercano (proveedores verificados + chat)',
        gratis: { text: '✓ Incluido Gratis', tone: 'yes' },
        vecino: { text: '✓ Incluido en App', tone: 'yes' },
        admin: { text: '✓ Incluido Gratis', tone: 'yes' },
        total: { text: '✓ Incluido Gratis', tone: 'yes' }
      },
      {
        label: '🗳️ Voto Digital y Cartas Consulta',
        gratis: { text: '✓ Incluido Gratis', tone: 'yes' },
        vecino: { text: '✓ Vota desde la App', tone: 'yes' },
        admin: { text: '✓ Incluido Gratis', tone: 'yes' },
        total: { text: '✓ Incluido Gratis', tone: 'yes' }
      },
      {
        label: '🏘️ Inmuebles, Alícuotas, Inquilinos y permisos',
        gratis: { text: '✓ Incluido Gratis', tone: 'yes' },
        vecino: { text: '✓ Autorizados de tu hogar', tone: 'yes' },
        admin: { text: '✓ Incluido Gratis', tone: 'yes' },
        total: { text: '✓ Incluido Gratis', tone: 'yes' }
      },
      {
        label: '🎾 Reservas de Áreas Comunes (Salón, canchas, piscina)',
        gratis: { text: '✓ Gratis en App', tone: 'yes' },
        vecino: { text: '✓ App + Voz WhatsApp IA', tone: 'cyan' },
        admin: { text: '✓ Gratis en App', tone: 'yes' },
        total: { text: '✓ App + Voz WhatsApp IA', tone: 'ia' }
      },
      {
        label: '📋 Trámites (residencia, solvencias, mudanzas, obras)',
        gratis: { text: '✓ Gratis en App', tone: 'yes' },
        vecino: { text: '✓ App + WhatsApp IA', tone: 'cyan' },
        admin: { text: '✓ Gratis en App', tone: 'yes' },
        total: { text: '✓ App + WhatsApp IA', tone: 'ia' }
      }
    ]
  }
];

const UNIT_PRESETS = [20, 40, 80, 150];

function formatMoney(value, forceDecimals = false) {
  const num = Number(value) || 0;
  if (!forceDecimals && Math.abs(num - Math.round(num)) < 0.005) {
    return `$${Math.round(num).toLocaleString('es-VE')}`;
  }
  return `$${num.toFixed(2)}`;
}

function renderCellBadge(cell) {
  if (!cell) return null;
  if (cell.tone === 'no') {
    return <span className="cell-badge--no">{cell.text}</span>;
  }
  return <span className={`cell-badge cell-badge--${cell.tone}`}>{cell.text}</span>;
}

export default function PricingSection({
  units: externalUnits,
  onUnitsChange,
  billingCycle: externalBilling,
  onBillingCycleChange,
  onSelectPlan
}) {
  const [internalUnits, setInternalUnits] = useState(40);
  const [internalBilling, setInternalBilling] = useState('monthly');
  const [selectedFeatureId, setSelectedFeatureId] = useState(null);
  const [hoveredFeatureId, setHoveredFeatureId] = useState(null);
  const [mobileCompareTab, setMobileCompareTab] = useState('total');

  const rawUnits = externalUnits !== undefined ? externalUnits : internalUnits;
  const units = Math.min(200, Math.max(15, Number(rawUnits) || 40));
  const setUnits = (val) => {
    const clamped = Math.min(200, Math.max(15, Number(val) || 40));
    if (onUnitsChange) onUnitsChange(clamped);
    else setInternalUnits(clamped);
  };

  const billingCycle = externalBilling !== undefined ? externalBilling : internalBilling;
  const setBillingCycle = (next) => {
    if (onBillingCycleChange) onBillingCycleChange(next);
    else setInternalBilling(next);
  };

  const activeFeatureId = selectedFeatureId || hoveredFeatureId;
  const activeFeature = useMemo(
    () => ECOSYSTEM_CAPABILITIES.find((item) => item.id === activeFeatureId) || null,
    [activeFeatureId]
  );

  // Cálculos exactos y coherentes en tiempo real
  const pricing = useMemo(() => {
    const isAnnual = billingCycle === 'annual';

    // Plan 2: Vecino IA Plus
    const vecinoMonthly = 1.99;
    const vecinoAnnual = 19.0;
    const vecinoAnnualMonthly = Number((vecinoAnnual / 12).toFixed(2)); // $1.58

    // Plan 3: Condominio IA Admin (escalonado por tramo de viviendas)
    const adminTier =
      units <= 30
        ? { label: 'Hasta 30 viviendas', monthly: 19, annual: 190 }
        : units <= 80
        ? { label: 'Tramo 31–80 viviendas', monthly: 29, annual: 290 }
        : { label: 'Más de 80 viviendas', monthly: 39, annual: 390 };

    const adminAnnualMonthly = Number((adminTier.annual / 12).toFixed(2));

    // Plan 4: Condominio IA Total ($1.10/viv/mes mín $35 | Anual $0.95/viv/mes mín $350/año)
    const totalMonthly = Math.max(35, Math.round(units * 1.1 * 100) / 100);
    const totalPerUnitMonthly = Number((totalMonthly / units).toFixed(2));

    const totalAnnual = Math.max(350, Math.round(units * 0.95 * 12));
    const totalAnnualMonthly = Number((totalAnnual / 12).toFixed(2));
    const totalPerUnitAnnual = Number((totalAnnualMonthly / units).toFixed(2));

    // Comparativa real frente a pagar Junta Admin + Vecino IA Plus por separado
    const separateMonthly = Number((adminTier.monthly + units * vecinoMonthly).toFixed(2));
    const savingsMonthly = Math.max(0, Math.round(separateMonthly - totalMonthly));
    const savingsPctMonthly = Math.round(((separateMonthly - totalMonthly) / separateMonthly) * 100);

    const separateAnnual = Math.round(adminTier.annual + units * vecinoAnnual);
    const separateAnnualMonthly = Number((separateAnnual / 12).toFixed(2));
    const savingsAnnualYear = Math.max(0, Math.round(separateAnnual - totalAnnual));
    const savingsAnnualMonth = Math.max(0, Math.round(separateAnnualMonthly - totalAnnualMonthly));
    const savingsPctAnnual = Math.round(((separateAnnual - totalAnnual) / separateAnnual) * 100);

    return {
      isAnnual,
      vecinoMonthly,
      vecinoAnnual,
      vecinoAnnualMonthly,
      adminTier,
      adminAnnualMonthly,
      totalMonthly,
      totalPerUnitMonthly,
      totalAnnual,
      totalAnnualMonthly,
      totalPerUnitAnnual,
      separateMonthly,
      savingsMonthly,
      savingsPctMonthly,
      separateAnnual,
      separateAnnualMonthly,
      savingsAnnualYear,
      savingsAnnualMonth,
      savingsPctAnnual
    };
  }, [units, billingCycle]);

  const sliderPct = ((units - 15) / (200 - 15)) * 100;

  const getPlanHighlightClass = (planId) => {
    if (!activeFeature) return '';
    return activeFeature.plans.includes(planId) ? 'is-highlighted' : 'is-dimmed';
  };

  const isPlanMatching = (planId) => Boolean(activeFeature && activeFeature.plans.includes(planId));

  const triggerPlanCta = (planId, planName, priceSummary) => {
    if (onSelectPlan) {
      onSelectPlan({
        planId,
        planName,
        units,
        billingCycle,
        priceSummary
      });
    }
  };

  return (
    <section id="planes" className="pricing-section" aria-labelledby="pricing-main-title">
      <div className="pricing-container">
        {/* ENCABEZADO PRINCIPAL */}
        <header className="pricing-header">
          <span className="pricing-eyebrow">
            ✨ PLANES, VENTAJAS Y PRECIOS TRANSPARENTES · SIN COMPROMISO
          </span>
          <h2 id="pricing-main-title" className="pricing-title">
            Empieza Gratis para Siempre o Activa la{' '}
            <span className="text-gradient">Inteligencia Artificial</span> a tu Medida
          </h2>
          <p className="pricing-subtitle">
            Tu comunidad entra sin fricción: <strong>nuestros Agentes de IA cargan tus archivos en segundos</strong>,
            disfrutas <strong>30 días gratis del Plan Condominio IA Total</strong> y después eliges libremente entre
            seguir en el Plan Gratis ($0) o potenciar la Junta, tu vivienda o toda la comunidad.
          </p>
        </header>

        {/* 1. BANNER SUPERIOR DE ARRANQUE SIN FRICCIÓN */}
        <div className="frictionless-banner" role="region" aria-label="Arranque sin fricción">
          <article className="frictionless-card frictionless-card--cyan">
            <div className="frictionless-icon" aria-hidden="true">📂</div>
            <div className="frictionless-body">
              <h3>Carga Inicial con IA Gratis en Segundos</h3>
              <p>
                Sube tus archivos actuales (Excel, PDFs, censos e históricos) tal como los tengas y nuestros Agentes de IA
                ordenan y configuran todo tu condominio sin transcribir nada a mano.
              </p>
            </div>
          </article>

          <article className="frictionless-card frictionless-card--gold">
            <div className="frictionless-icon" aria-hidden="true">🎁</div>
            <div className="frictionless-body">
              <h3>30 Días del Plan Más Premium de Regalo</h3>
              <p>
                Al dar de alta tu comunidad disfrutas durante 30 días de TODAS las funciones IA para la Junta y para
                todos los vecinos, sin tarjeta ni compromiso de permanencia.
              </p>
            </div>
          </article>

          <article className="frictionless-card frictionless-card--emerald">
            <div className="frictionless-icon" aria-hidden="true">🌱</div>
            <div className="frictionless-body">
              <h3>Base Gratuita para Siempre</h3>
              <p>
                Pasados los 30 días, la comunidad decide libremente si continúa en el Plan Gratis ($0) o activa el plan IA
                que mejor se adapte a su conjunto.
              </p>
            </div>
          </article>
        </div>

        {/* 2. VITRINA GRÁFICA DE VENTAJAS Y 10 BOTONES VISUALES DEL ECOSISTEMA */}
        <div className="ecosystem-showcase" role="region" aria-label="Capacidades del ecosistema IA Condo">
          <div className="ecosystem-top">
            <div>
              <span className="ecosystem-kicker">⚡ Vitrina Interactiva del Ecosistema IA Condo</span>
              <h3 className="ecosystem-heading">
                Explora las 10 capacidades clave y descubre qué planes las incluyen
              </h3>
              <p className="ecosystem-hint">
                Haz clic o pasa el cursor sobre cualquier capacidad para resaltar abajo los planes que la incluyen.
              </p>
            </div>

            <div className="ecosystem-legend" aria-hidden="true">
              <span className="legend-pill legend-pill--free">● Incluido GRATIS</span>
              <span className="legend-pill legend-pill--ia">● Potenciado con PLAN IA</span>
            </div>
          </div>

          <div className="ecosystem-grid">
            {ECOSYSTEM_CAPABILITIES.map((cap) => {
              const isSelected = selectedFeatureId === cap.id;
              const isActive = activeFeatureId === cap.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  className={`eco-pill-btn ${cap.tone === 'ia' ? 'eco-pill-btn--ia' : ''} ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredFeatureId(cap.id)}
                  onMouseLeave={() => setHoveredFeatureId(null)}
                  onFocus={() => setHoveredFeatureId(cap.id)}
                  onBlur={() => setHoveredFeatureId(null)}
                  onClick={() => setSelectedFeatureId((prev) => (prev === cap.id ? null : cap.id))}
                >
                  <div>
                    <div className="eco-pill-head">
                      <span className="eco-pill-icon" aria-hidden="true">{cap.icon}</span>
                      <span className={`eco-pill-tag eco-pill-tag--${cap.tone}`}>{cap.tag}</span>
                    </div>
                    <div className="eco-pill-title" style={{ marginTop: '0.45rem' }}>
                      {cap.title}
                    </div>
                  </div>
                  <div className="eco-pill-desc">{cap.desc}</div>
                </button>
              );
            })}
          </div>

          {/* Micro-banda interactiva de detalle y filtro de planes */}
          <div
            className={`eco-microband ${activeFeature ? '' : 'eco-microband--idle'}`}
            aria-live="polite"
          >
            {activeFeature ? (
              <>
                <div className="eco-microband-info">
                  <div className="eco-microband-title">
                    <span>{activeFeature.icon}</span>
                    <span>{activeFeature.title}</span>
                    <span className={`eco-pill-tag eco-pill-tag--${activeFeature.tone}`}>
                      {activeFeature.tag}
                    </span>
                  </div>
                  <p className="eco-microband-desc">
                    {activeFeature.desc}
                    {activeFeature.extraNote ? ` ${activeFeature.extraNote}` : ''}
                  </p>
                </div>

                <div className="eco-microband-plans">
                  <span style={{ fontSize: '0.73rem', color: '#94a3b8', fontWeight: 700 }}>
                    Incluido en:
                  </span>
                  {activeFeature.plans.map((pId) => (
                    <span key={pId} className={`eco-plan-chip eco-plan-chip--${pId}`}>
                      {PLAN_META[pId].label}
                    </span>
                  ))}
                  {selectedFeatureId && (
                    <button
                      type="button"
                      className="eco-clear-btn"
                      onClick={() => {
                        setSelectedFeatureId(null);
                        setHoveredFeatureId(null);
                      }}
                    >
                      Ver todos ✕
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="eco-microband-info">
                <p className="eco-microband-desc">
                  💡 <strong>Tip interactivo:</strong> Selecciona o pasa el cursor por cualquiera de los 10 botones de
                  arriba para ver su detalle completo y resaltar al instante las tarjetas de planes que lo incluyen.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 3. SELECTOR INTERACTIVO DE VIVIENDAS + TOGGLE MENSUAL / ANUAL */}
        <div className="pricing-controls-panel" role="region" aria-label="Calculadora de viviendas y ciclo de pago">
          <div>
            <div className="slider-header-row">
              <label htmlFor="pricing-units-slider" className="slider-label">
                🏘️ ¿Cuántas viviendas tiene tu condominio?
              </label>

              <div className="slider-stepper">
                <button
                  type="button"
                  className="stepper-btn"
                  aria-label="Disminuir viviendas"
                  disabled={units <= 15}
                  onClick={() => setUnits(units - 1)}
                >
                  −
                </button>
                <span className="slider-value-readout">{units} viviendas</span>
                <button
                  type="button"
                  className="stepper-btn"
                  aria-label="Aumentar viviendas"
                  disabled={units >= 200}
                  onClick={() => setUnits(units + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <input
              id="pricing-units-slider"
              type="range"
              min="15"
              max="200"
              step="1"
              value={units}
              onChange={(e) => setUnits(Number(e.target.value))}
              className="units-range-input"
              style={{ '--slider-pct': `${sliderPct}%` }}
            />

            <div className="units-presets-row">
              <div className="units-presets-group">
                {UNIT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`unit-preset-btn ${units === preset ? 'is-selected' : ''}`}
                    onClick={() => setUnits(preset)}
                  >
                    {preset} viv.
                  </button>
                ))}
              </div>
              <span className="units-bounds-note">Rango: 15 a 200 viviendas</span>
            </div>
          </div>

          <div className="billing-toggle-box">
            <span className="billing-toggle-label">Modalidad de Facturación</span>
            <div className="billing-toggle-track" role="group" aria-label="Ciclo de facturación">
              <button
                type="button"
                className={`billing-toggle-btn ${!pricing.isAnnual ? 'is-active' : ''}`}
                aria-pressed={!pricing.isAnnual}
                onClick={() => setBillingCycle('monthly')}
              >
                Pago Mensual
              </button>
              <button
                type="button"
                className={`billing-toggle-btn billing-toggle-btn--annual ${pricing.isAnnual ? 'is-active' : ''}`}
                aria-pressed={pricing.isAnnual}
                onClick={() => setBillingCycle('annual')}
              >
                <span>Pago Anual</span>
                <span className="billing-save-badge">Ahorra 2 meses</span>
              </button>
            </div>
            <div className="billing-subnote">
              {pricing.isAnnual
                ? 'Mostrando tarifa anual preferencial con ahorro automático aplicado.'
                : 'Sin permanencia mínima · Cambia o cancela cuando tu comunidad decida.'}
            </div>
          </div>
        </div>

        {/* 4. LAS 4 TARJETAS DE PLANES */}
        <div className="plans-grid">
          {/* PLAN 1: COMUNIDAD GRATIS */}
          <article className={`plan-card plan-card--gratis ${getPlanHighlightClass('gratis')}`}>
            <div>
              {isPlanMatching('gratis') && (
                <div className="plan-match-pill">✓ Incluye esta ventaja</div>
              )}
              <span className="plan-top-tag plan-top-tag--gratis">
                BASE PERMANENTE · COMUNIDAD
              </span>
              <h3 className="plan-name">🌱 Comunidad Gratis</h3>
              <p className="plan-subtitle">
                Toda la operación esencial de tu condominio sin mensualidades fijas, para siempre.
              </p>

              <div className="plan-price-block">
                <div className="plan-price-row">
                  <span className="plan-price-amount">$0</span>
                  <span className="plan-price-period">USD / mes</span>
                </div>
                <div className="plan-price-meta plan-price-meta--emerald">
                  Gratis para siempre · Sin tarjeta
                </div>
              </div>

              <div className="plan-gift-badge">
                <span aria-hidden="true">🎁</span>
                <span>Incluye 30 días de regalo con Condominio IA Total activado</span>
              </div>

              <ul className="plan-features-list">
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Carga inicial automática de tus archivos e históricos con Agentes IA</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Contabilidad BCV (USD/Bs), emisión de recibos y reporte de pagos en App</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Subida de extractos bancarios (conciliación manual)</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Hasta 2 cuentas/cajas bancarias y 1 año de archivo histórico</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Control de Accesos en App (Frecuentes/Portón SMS, Invitados QR y Deliverys) + Garita Móvil con escáner cédula/placa</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Reparaciones conectadas con Profesional Cercano + Chat respaldado</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Voto Digital de vecinos (Cartas Consulta) para aprobar presupuestos</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Gestión de Inmuebles, Alícuotas, Inquilinos/Autorizados con permisos</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--emerald">✓</span>
                  <span>Reservas de áreas comunes y Solicitudes (residencia, solvencias, mudanzas) desde la App</span>
                </li>
                <li className="plan-feature-item plan-feature-item--excluded">
                  <span className="plan-check plan-check--no">✕</span>
                  <span>Sin notificaciones al celular al llegar delivery/visita a garita (tras los 30 días)</span>
                </li>
                <li className="plan-feature-item plan-feature-item--excluded">
                  <span className="plan-check plan-check--no">✕</span>
                  <span>Sin atención directa del Agente de IA por WhatsApp / notas de voz (tras los 30 días)</span>
                </li>
                <li className="plan-feature-item plan-feature-item--excluded">
                  <span className="plan-check plan-check--no">✕</span>
                  <span>Sin sugerencia automática por IA de a qué casa pertenece cada pago del banco</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              className="plan-cta-btn plan-cta-btn--gratis"
              onClick={() => triggerPlanCta('gratis', 'Comunidad Gratis', '$0 USD / mes (30 días Todo IA de regalo)')}
            >
              Empezar Gratis Ahora (30 Días Todo IA)
            </button>
          </article>

          {/* PLAN 2: VECINO IA PLUS */}
          <article className={`plan-card plan-card--vecino ${getPlanHighlightClass('vecino')}`}>
            <div>
              {isPlanMatching('vecino') && (
                <div className="plan-match-pill">✓ Incluye esta ventaja</div>
              )}
              <span className="plan-top-tag plan-top-tag--vecino">
                PARA VECINOS INDIVIDUALES
              </span>
              <h3 className="plan-name">🙋‍♂️ Vecino IA Plus</h3>
              <p className="plan-subtitle">
                Ideal si tu condominio usa el Plan Gratis pero tú quieres máxima comodidad VIP en tu celular.
              </p>

              <div className="plan-price-block">
                {pricing.isAnnual ? (
                  <>
                    <div className="plan-price-row">
                      <span className="plan-price-amount">$19.00</span>
                      <span className="plan-price-period">USD / año</span>
                    </div>
                    <div className="plan-price-meta plan-price-meta--cyan">
                      $1.58/mes por vivienda · 2 meses gratis
                    </div>
                    <div className="plan-price-meta" style={{ color: '#94a3b8', fontWeight: 600 }}>
                      Mensual: $1.99 · Trimestral: $5.50
                    </div>
                  </>
                ) : (
                  <>
                    <div className="plan-price-row">
                      <span className="plan-price-amount">$1.99</span>
                      <span className="plan-price-period">USD / mes</span>
                    </div>
                    <div className="plan-price-meta plan-price-meta--cyan">
                      Por vivienda (propietario + familia / inquilinos)
                    </div>
                    <div className="plan-price-meta" style={{ color: '#94a3b8', fontWeight: 600 }}>
                      Trimestral: $5.50 · Anual: $19.00 (2 meses gratis)
                    </div>
                  </>
                )}
              </div>

              <div className="plan-list-lead" style={{ color: '#7dd3fc' }}>
                Desbloquea para tu vivienda:
              </div>
              <ul className="plan-features-list">
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--cyan">✓</span>
                  <span>
                    🔔 Notificaciones instantáneas al celular apenas llega tu delivery, encomienda o visita a la garita
                  </span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--cyan">✓</span>
                  <span>
                    🤖 Hablar directo 24/7 con el Agente de IA por WhatsApp (incluso con notas de voz y fotos) para crear
                    pases QR, avisar deliverys, reservar la cancha, pedir datos de pago o enviar captura de tu pago
                  </span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--cyan">✓</span>
                  <span>
                    ⚡ Copia de Pago Móvil calculado a tasa BCV del día en 1 toque y lectura IA de tus comprobantes
                  </span>
                </li>
              </ul>

              <div className="plan-info-note" style={{ borderColor: 'rgba(56, 189, 248, 0.3)', background: 'rgba(56, 189, 248, 0.08)' }}>
                ✨ Incluye a toda tu vivienda (propietario, pareja, hijos o inquilinos autorizados) sin esperar votación de asamblea.
              </div>
            </div>

            <button
              type="button"
              className="plan-cta-btn plan-cta-btn--vecino"
              onClick={() =>
                triggerPlanCta(
                  'vecino',
                  'Vecino IA Plus',
                  pricing.isAnnual ? '$19.00 USD / año ($1.58/mes)' : '$1.99 USD / mes'
                )
              }
            >
              Activar en mi Vivienda
            </button>
          </article>

          {/* PLAN 3: CONDOMINIO IA ADMIN */}
          <article className={`plan-card plan-card--admin ${getPlanHighlightClass('admin')}`}>
            <div>
              {isPlanMatching('admin') && (
                <div className="plan-match-pill">✓ Incluye esta ventaja</div>
              )}
              <span className="plan-top-tag plan-top-tag--admin">
                SOLO DIRECTIVA Y CONTABILIDAD IA
              </span>
              <h3 className="plan-name">🏛️ Condominio IA Admin</h3>
              <p className="plan-subtitle">
                Automatiza todo el trabajo pesado del administrador y la Junta Directiva.
              </p>

              <div className="plan-price-block">
                {pricing.isAnnual ? (
                  <>
                    <div className="plan-price-row">
                      <span className="plan-price-amount">{formatMoney(pricing.adminTier.annual)}</span>
                      <span className="plan-price-period">USD / año</span>
                    </div>
                    <div className="plan-price-meta plan-price-meta--indigo">
                      Equivale a {formatMoney(pricing.adminAnnualMonthly, true)}/mes · Ahorras 2 meses
                    </div>
                  </>
                ) : (
                  <>
                    <div className="plan-price-row">
                      <span className="plan-price-amount">{formatMoney(pricing.adminTier.monthly)}</span>
                      <span className="plan-price-period">USD / mes</span>
                    </div>
                    <div className="plan-price-meta plan-price-meta--indigo">
                      O {formatMoney(pricing.adminTier.annual)}/año en pago anual (2 meses gratis)
                    </div>
                  </>
                )}

                <span className="plan-tier-pill">
                  📐 {pricing.adminTier.label} · {units} viv.
                </span>
              </div>

              <div className="plan-list-lead">Todo lo de Comunidad Gratis +</div>
              <ul className="plan-features-list">
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--indigo">✓</span>
                  <span>
                    🧠 Conciliación Bancaria con IA: al importar el extracto, la IA sugiere automáticamente a qué casa o
                    apartamento corresponde cada ingreso
                  </span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--indigo">✓</span>
                  <span>
                    📸 Escáner IA de Facturas (extrae RIF, proveedor, fecha y monto con una foto o PDF) y auditoría de
                    discrepancias BCV
                  </span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--indigo">✓</span>
                  <span>
                    🏦 Cuentas y cajas ilimitadas (Bolívares, USD, Zelle, Efectivo, Fondo de Reserva)
                  </span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--indigo">✓</span>
                  <span>🗂️ Archivo histórico extendido hasta 5 años</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--indigo">✓</span>
                  <span>
                    🤖 Asistente Ejecutivo IA en WhatsApp para miembros de la Junta y despacho a proveedores de la agenda
                  </span>
                </li>
              </ul>

              <div className="plan-info-note">
                ℹ️ Los vecinos usan la App gratis o pueden suscribir Vecino IA Plus individualmente.
              </div>
            </div>

            <button
              type="button"
              className="plan-cta-btn plan-cta-btn--admin"
              onClick={() =>
                triggerPlanCta(
                  'admin',
                  'Condominio IA Admin',
                  pricing.isAnnual
                    ? `${formatMoney(pricing.adminTier.annual)} USD / año (${units} viv.)`
                    : `${formatMoney(pricing.adminTier.monthly)} USD / mes (${units} viv.)`
                )
              }
            >
              Probar 30 Días Gratis para la Junta
            </button>
          </article>

          {/* PLAN 4: CONDOMINIO IA TOTAL (ESTRELLA) */}
          <article className={`plan-card plan-card--total ${getPlanHighlightClass('total')}`}>
            <div>
              {isPlanMatching('total') && (
                <div className="plan-match-pill">✓ Incluye esta ventaja</div>
              )}
              <span className="plan-top-tag plan-top-tag--total">
                ⭐ MÁS ELEGIDO · INCLUYE A TODOS LOS VECINOS (AHORRA +{pricing.isAnnual ? pricing.savingsPctAnnual : pricing.savingsPctMonthly}%)
              </span>
              <h3 className="plan-name">💎 Condominio IA Total</h3>
              <p className="plan-subtitle">
                Toda la IA administrativa para la Junta + WhatsApp IA 24/7 y Alertas de Delivery activadas para{' '}
                <strong>ABSOLUTAMENTE TODOS</strong> los vecinos del conjunto.
              </p>

              <div className="plan-price-block">
                {pricing.isAnnual ? (
                  <>
                    <div className="plan-price-row">
                      <span className="plan-price-amount">{formatMoney(pricing.totalAnnualMonthly)}</span>
                      <span className="plan-price-period">USD / mes</span>
                    </div>
                    <div className="plan-price-meta plan-price-meta--gold">
                      Facturado {formatMoney(pricing.totalAnnual)}/año ({formatMoney(pricing.totalPerUnitAnnual, true)}/viv./mes)
                    </div>
                  </>
                ) : (
                  <>
                    <div className="plan-price-row">
                      <span className="plan-price-amount">{formatMoney(pricing.totalMonthly)}</span>
                      <span className="plan-price-period">USD / mes</span>
                    </div>
                    <div className="plan-price-meta plan-price-meta--gold">
                      {formatMoney(pricing.totalPerUnitMonthly, true)} por vivienda/mes ({units} viv. · mín. $35/mes)
                    </div>
                  </>
                )}
              </div>

              {/* Comparativa de ahorro en vivo */}
              <div className="plan-savings-box" aria-live="polite">
                {pricing.isAnnual ? (
                  <>
                    <div className="plan-savings-headline">
                      🔥 ¡Ahorran {formatMoney(pricing.savingsAnnualYear)} al año ({pricing.savingsPctAnnual}% menos)!
                    </div>
                    <p className="plan-savings-copy">
                      Solo <strong>{formatMoney(pricing.totalAnnualMonthly)}/mes</strong> entre todo el conjunto (
                      <strong>{formatMoney(pricing.totalPerUnitAnnual, true)}</strong> por vecino · {formatMoney(pricing.totalAnnual)}/año)
                      — frente a <span className="plan-savings-strike">{formatMoney(pricing.separateAnnual)}/año</span> si la Junta y cada
                      vecino lo pagaran por separado.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="plan-savings-headline">
                      🔥 ¡Ahorran {formatMoney(pricing.savingsMonthly)} todos los meses!
                    </div>
                    <p className="plan-savings-copy">
                      Solo <strong>{formatMoney(pricing.totalMonthly)}/mes</strong> entre todo el conjunto (
                      <strong>{formatMoney(pricing.totalPerUnitMonthly, true)}</strong> en el recibo mensual de cada vecino)
                      — frente a <span className="plan-savings-strike">{formatMoney(Math.round(pricing.separateMonthly))}/mes</span> si la
                      Junta y cada vecino lo pagaran por separado.
                    </p>
                  </>
                )}
              </div>

              <ul className="plan-features-list">
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--gold">✓</span>
                  <span>
                    Todo el Plan Condominio IA Admin al 100% (Conciliación IA por casa, Escáner de Facturas, Cuentas
                    ilimitadas y 5 años de historial)
                  </span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--gold">✓</span>
                  <span>
                    <strong>Vecino IA Plus ACTIVADO PARA TODAS LAS VIVIENDAS</strong> (Propietarios, familiares e
                    inquilinos autorizados)
                  </span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--gold">✓</span>
                  <span>🔔 Notificaciones en vivo de llegada de deliverys y visitas para toda la comunidad</span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--gold">✓</span>
                  <span>
                    🤖 Agente de IA 24/7 en WhatsApp (texto, fotos y notas de voz) ilimitado para todos los vecinos y la
                    Junta
                  </span>
                </li>
                <li className="plan-feature-item">
                  <span className="plan-check plan-check--gold">✓</span>
                  <span>Soporte e implementación prioritaria</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              className="plan-cta-btn plan-cta-btn--total"
              onClick={() =>
                triggerPlanCta(
                  'total',
                  'Condominio IA Total',
                  pricing.isAnnual
                    ? `${formatMoney(pricing.totalAnnual)} USD / año (${formatMoney(pricing.totalAnnualMonthly)}/mes · ${units} viv.)`
                    : `${formatMoney(pricing.totalMonthly)} USD / mes (${units} viv.)`
                )
              }
            >
              Empezar 30 Días Gratis Todo Incluido
            </button>
          </article>
        </div>

        {/* 5. MATRIZ GRÁFICA COMPARATIVA (Desktop: Tabla · Mobile: Pestañas por Plan) */}
        <div className="comparison-wrapper" role="region" aria-label="Matriz comparativa de planes">
          <div className="comparison-header">
            <h3>Comparativa Completa por Categoría</h3>
            <p>
              Revisa al detalle qué incluye el Plan Gratis y qué desbloquea cada suscripción con Inteligencia Artificial.
            </p>
          </div>

          {/* Vista Desktop */}
          <div className="comparison-desktop">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th scope="col">Capacidad / Módulo</th>
                  <th scope="col" className="th-plan-gratis">🌱 Comunidad Gratis</th>
                  <th scope="col" className="th-plan-vecino">🙋‍♂️ Vecino IA Plus</th>
                  <th scope="col" className="th-plan-admin">🏛️ Condominio IA Admin</th>
                  <th scope="col" className="th-plan-total">💎 Condominio IA Total</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_CATEGORIES.map((cat) => (
                  <React.Fragment key={cat.id}>
                    <tr className="comparison-cat-row">
                      <td colSpan={5}>{cat.title}</td>
                    </tr>
                    {cat.rows.map((row, idx) => (
                      <tr key={`${cat.id}-${idx}`}>
                        <td className="comparison-feature-cell">{row.label}</td>
                        <td className="comparison-val-cell">{renderCellBadge(row.gratis)}</td>
                        <td className="comparison-val-cell">{renderCellBadge(row.vecino)}</td>
                        <td className="comparison-val-cell">{renderCellBadge(row.admin)}</td>
                        <td className="comparison-val-cell td-plan-total">{renderCellBadge(row.total)}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vista Móvil con Pestañas Interactivas por Plan (cero scroll horizontal) */}
          <div className="comparison-mobile">
            <div className="mobile-tabs-bar" role="tablist" aria-label="Seleccionar plan para comparar">
              {Object.values(PLAN_META).map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  role="tab"
                  aria-selected={mobileCompareTab === plan.id}
                  className={`mobile-tab-btn ${
                    mobileCompareTab === plan.id ? `is-active--${plan.id}` : ''
                  }`}
                  onClick={() => setMobileCompareTab(plan.id)}
                >
                  {plan.short}
                </button>
              ))}
            </div>

            <div>
              {COMPARISON_CATEGORIES.map((cat) => (
                <div key={cat.id} className="mobile-cat-card">
                  <div className="mobile-cat-title">{cat.title}</div>
                  {cat.rows.map((row, idx) => (
                    <div key={`${cat.id}-m-${idx}`} className="mobile-cat-row">
                      <span className="mobile-cat-label">{row.label}</span>
                      <div className="mobile-cat-val">{renderCellBadge(row[mobileCompareTab])}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 6. BANDA GRÁFICA DE MÉTODOS DE PAGO Y FACTURACIÓN TRANSPARENTE */}
        <div className="payment-band" role="region" aria-label="Métodos de pago y facturación transparente">
          <div className="payment-band-head">
            <h4>💳 Métodos de Pago Flexibles y Facturación Transparente para Condominios</h4>
            <span>✓ 0% comisiones ocultas · Tasa oficial BCV</span>
          </div>

          <div className="payment-methods-grid">
            <div className="payment-method-item">
              <span className="payment-method-icon" aria-hidden="true">📲</span>
              <div>
                <div className="payment-method-title">Pago Móvil / Transferencia Bancaria</div>
                <div className="payment-method-sub">En Bolívares calculados automáticamente a tasa oficial BCV del día.</div>
              </div>
            </div>

            <div className="payment-method-item">
              <span className="payment-method-icon" aria-hidden="true">💵</span>
              <div>
                <div className="payment-method-title">Zelle / Divisas</div>
                <div className="payment-method-sub">Pago directo en dólares con verificación rápida para tu comunidad.</div>
              </div>
            </div>

            <div className="payment-method-item">
              <span className="payment-method-icon" aria-hidden="true">💳</span>
              <div>
                <div className="payment-method-title">Tarjeta Internacional</div>
                <div className="payment-method-sub">Débito o crédito internacional para suscripciones mensuales o anuales.</div>
              </div>
            </div>

            <div className="payment-method-item">
              <span className="payment-method-icon" aria-hidden="true">📄</span>
              <div>
                <div className="payment-method-title">Comprobante para Gasto Ordinario</div>
                <div className="payment-method-sub">Emisión de soporte administrativo para respaldar el gasto en el recibo mensual del condominio.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
