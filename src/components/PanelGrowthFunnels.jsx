import React, { useMemo, useState } from 'react';

const BOARD_STAGES = [
  { id: 'all', label: 'Todos', color: '#0f172a', bg: '#f1f5f9', border: '#cbd5e1' },
  { id: 'logged_empty', label: '1. Logueados sin carga', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { id: 'loading_data', label: '2. Cargando Condominio', color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { id: 'active_using', label: '3. Activos Usando App', color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4' },
  { id: 'inactive_churn', label: '4. Dejaron de Usar (>14d)', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
  { id: 'paid_b2b', label: '5. Plan de Pago IA Condo', color: '#065f46', bg: '#ecfdf5', border: '#a7f3d0' },
];

const GARITA_STAGES = [
  { id: 'all', label: 'Todas', color: '#0f172a', bg: '#f1f5f9', border: '#cbd5e1' },
  { id: 'pending_activation', label: '1. Por Activar (Sin ingreso)', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { id: 'activated_no_use', label: '2. Activadas (0 escaneos QR)', color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { id: 'active_qr', label: '3. Usando QR Activamente', color: '#065f46', bg: '#ecfdf5', border: '#a7f3d0' },
  { id: 'inactive_churn', label: '4. Enfriadas (>7d sin QR)', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
];

const NEIGHBOR_STAGES = [
  { id: 'all', label: 'Todos', color: '#0f172a', bg: '#f1f5f9', border: '#cbd5e1' },
  { id: 'contacted', label: '1. Contactaron (Sin alta)', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { id: 'registered', label: '2. Se Dieron de Alta', color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { id: 'active_using', label: '3. Activos Usando App', color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4' },
  { id: 'paid_b2c', label: '4. Plan de Pago Usuarios', color: '#065f46', bg: '#ecfdf5', border: '#a7f3d0' },
];

function getStageMeta(stages, id) {
  return stages.find((s) => s.id === id) || stages[0];
}

function formatRelativeDate(isoStr) {
  if (!isoStr) return 'Sin registro';
  const ms = new Date(isoStr).getTime();
  if (Number.isNaN(ms)) return 'Sin registro';
  const diffDays = Math.floor((Date.now() - ms) / 86400000);
  if (diffDays <= 0) return 'Hoy';
  if (diffDays === 1) return 'Hace 1 día';
  if (diffDays < 30) return `Hace ${diffDays} días`;
  const months = Math.floor(diffDays / 30);
  return months === 1 ? 'Hace 1 mes' : `Hace ${months} meses`;
}

function buildWaLink(phoneDigits, message) {
  const digits = String(phoneDigits || '').replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function getBoardWaMessage(item) {
  const saludo = item.adminName ? `Hola ${item.adminName}` : 'Hola';
  const condo = item.name || 'su condominio';
  if (item.stage === 'inactive_churn') {
    return `${saludo}, le saluda el equipo de IA Condo. Notamos que en ${condo} llevan ${item.daysInactive || 15} días sin actividad en la plataforma. ¿Le ayudamos hoy en 10 minutos a retomar la carga de bancos, gastos o garita con nuestra IA?`;
  }
  if (item.stage === 'logged_empty' || item.stage === 'loading_data') {
    const missing = [];
    if (!item.checklist?.hasUnits) missing.push('listado de inmuebles');
    if (!item.checklist?.hasExpenses) missing.push('gastos del mes');
    if (!item.checklist?.hasBanks) missing.push('cuentas/extractos bancarios');
    if (!item.checklist?.hasGarita) missing.push('garita de seguridad');
    const missingTxt = missing.length ? ` (${missing.join(', ')})` : '';
    return `${saludo}, le escribimos de IA Condo para acompañar a la Junta de ${condo}. Vemos que avanzaron ${item.setupScore}/4 en la configuración. Si nos envían sus archivos${missingTxt}, nuestro equipo lo deja listo hoy mismo.`;
  }
  if (item.stage === 'active_using') {
    return `${saludo}, felicitaciones por el uso activo de IA Condo en ${condo}. Queremos presentarles las opciones del Plan de Pago IA Condo para mantener activos el Agente WhatsApp 24/7, conciliación bancaria IA y control QR sin interrupciones.`;
  }
  return `${saludo}, le escribimos de IA Condo para confirmar que todo esté funcionando de maravilla en ${condo}. ¿En qué podemos apoyar a la Junta hoy?`;
}

function getGaritaWaMessage(item) {
  const condoTxt = item.linkedCondoNames?.length ? ` de ${item.linkedCondoNames.join(', ')}` : '';
  if (item.stage === 'pending_activation') {
    return `Hola, le escribimos de IA Condo. Su ${item.name}${condoTxt} ya está registrada para recibir pases QR y deliverys de los vecinos. Solo debe tocar este enlace directo desde el teléfono de la garita para activarla en 1 clic: ${item.oneTapUrl}`;
  }
  if (item.stage === 'activated_no_use' || item.stage === 'inactive_churn') {
    return `Hola, equipo de ${item.name}${condoTxt} (IA Condo). Vemos que tienen el acceso activado pero sin escaneos QR recientes. Aquí tienen su enlace directo de 1 clic para escanear pases de invitados y deliverys: ${item.oneTapUrl} ¿Necesitan un repaso rápido de 2 minutos?`;
  }
  return `Hola, equipo de ${item.name}${condoTxt}. ¡Excelente trabajo usando los pases QR de IA Condo! Aquí tienen su enlace rápido siempre a mano: ${item.oneTapUrl}`;
}

function getNeighborWaMessage(item) {
  const saludo = item.name && item.name !== 'Vecino IA Condo' ? `Hola ${item.name}` : 'Hola';
  if (item.stage === 'contacted') {
    return `${saludo}, gracias por contactar a IA Condo. ¿Desea activar gratis su cuenta de vecino en https://app.iacondo.com para enviar pases QR y avisos de delivery a su garita?`;
  }
  if (item.stage === 'registered') {
    return `${saludo}, bienvenido a IA Condo. Ya tienes tu cuenta activa en https://app.iacondo.com. Te ayudamos a enviar tu primer pase QR o aviso de delivery a la garita en menos de 1 minuto.`;
  }
  if (item.subscription?.trialExpired || item.stage === 'active_using') {
    return `${saludo}, vemos que ya usas IA Condo para tus accesos y deliverys. ¿Te compartimos los beneficios del Plan de Pago IA Condo para Usuarios para mantener activo tu Agente WhatsApp 24/7 y alertas en vivo?`;
  }
  return `${saludo}, gracias por ser parte del Plan de Pago de IA Condo. ¿En qué podemos ayudarte hoy?`;
}

export default function PanelGrowthFunnels({
  data,
  loading,
  isAgentView = false,
  onRefresh,
  onOpenTab,
  onCopyText,
}) {
  const [activeFunnel, setActiveFunnel] = useState('boards');
  const [stageFilter, setStageFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyAlerts, setOnlyAlerts] = useState(false);

  const summary = data?.summary || {};
  const funnels = data?.funnels || {
    boards: { counts: {}, items: [] },
    garitas: { counts: {}, items: [] },
    neighbors: { counts: {}, items: [] },
  };

  const handleSwitchFunnel = (nextFunnel) => {
    setActiveFunnel(nextFunnel);
    setStageFilter('all');
    setOnlyAlerts(false);
  };

  // Misiones comerciales prioritarias (para Vista Comercial y resumen de alertas CEO)
  const priorityMissions = useMemo(() => {
    const missions = [];
    (funnels.boards?.items || []).forEach((b) => {
      if (b.stage === 'inactive_churn') {
        missions.push({
          key: `b-${b.id}`,
          priority: 1,
          funnel: 'boards',
          tag: '🏛️ Junta inactiva',
          tagBg: '#fef2f2',
          tagColor: '#b91c1c',
          title: b.name,
          subtitle: `${b.daysInactive ?? '15+'} días sin uso · Carga ${b.setupScore}/4`,
          phoneDigits: b.adminPhoneDigits,
          waMessage: getBoardWaMessage(b),
        });
      } else if (b.stage === 'logged_empty' || b.stage === 'loading_data') {
        missions.push({
          key: `b-${b.id}`,
          priority: 2,
          funnel: 'boards',
          tag: '🏛️ Completar carga',
          tagBg: '#fffbeb',
          tagColor: '#b45309',
          title: b.name,
          subtitle: `Configuración ${b.setupScore}/4 · ${b.metrics?.realUnitsCount || 0} inmuebles`,
          phoneDigits: b.adminPhoneDigits,
          waMessage: getBoardWaMessage(b),
        });
      }
    });

    (funnels.garitas?.items || []).forEach((g) => {
      if (g.stage === 'pending_activation' || g.stage === 'inactive_churn') {
        missions.push({
          key: `g-${g.id}`,
          priority: g.stage === 'pending_activation' ? 1 : 2,
          funnel: 'garitas',
          tag: g.stage === 'pending_activation' ? '🛡️ Garita por activar' : '🛡️ Garita sin escaneos',
          tagBg: g.stage === 'pending_activation' ? '#fffbeb' : '#fef2f2',
          tagColor: g.stage === 'pending_activation' ? '#b45309' : '#b91c1c',
          title: g.name,
          subtitle: g.linkedCondoNames?.length ? g.linkedCondoNames.join(', ') : g.phone || 'Sin condominio asignado',
          phoneDigits: g.phoneDigits,
          waMessage: getGaritaWaMessage(g),
          oneTapUrl: g.oneTapUrl,
        });
      }
    });

    (funnels.neighbors?.items || []).forEach((n) => {
      if (n.stage === 'contacted' || n.subscription?.trialExpired) {
        missions.push({
          key: `n-${n.id}`,
          priority: n.subscription?.trialExpired ? 2 : 3,
          funnel: 'neighbors',
          tag: n.subscription?.trialExpired ? '🏠 Prueba vencida' : '🏠 Vecino por dar de alta',
          tagBg: '#f0f9ff',
          tagColor: '#0369a1',
          title: n.name,
          subtitle: n.condoNames?.length ? n.condoNames.join(', ') : n.phone || 'WhatsApp',
          phoneDigits: n.phoneDigits,
          waMessage: getNeighborWaMessage(n),
        });
      }
    });

    return missions.sort((a, b) => a.priority - b.priority).slice(0, 6);
  }, [funnels]);

  const currentStages =
    activeFunnel === 'boards'
      ? BOARD_STAGES
      : activeFunnel === 'garitas'
      ? GARITA_STAGES
      : NEIGHBOR_STAGES;

  const currentCounts = funnels[activeFunnel]?.counts || {};
  const rawItems = funnels[activeFunnel]?.items || [];

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rawItems.filter((item) => {
      if (stageFilter !== 'all' && item.stage !== stageFilter) return false;
      if (onlyAlerts) {
        if (activeFunnel === 'boards' && !['inactive_churn', 'logged_empty', 'loading_data'].includes(item.stage)) {
          return false;
        }
        if (activeFunnel === 'garitas' && !['pending_activation', 'activated_no_use', 'inactive_churn'].includes(item.stage)) {
          return false;
        }
        if (activeFunnel === 'neighbors' && !(item.stage === 'contacted' || item.stage === 'registered' || item.subscription?.trialExpired)) {
          return false;
        }
      }
      if (!q) return true;
      const haystack = [
        item.name,
        item.subdomain,
        item.city,
        item.serviceZone,
        item.adminName,
        item.adminPhone,
        item.phone,
        item.email,
        ...(item.linkedCondoNames || []),
        ...(item.condoNames || []),
        ...(item.garitas || []).map((g) => g.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [rawItems, stageFilter, onlyAlerts, searchQuery, activeFunnel]);

  const cardStyle = {
    background: '#ffffff',
    border: '1px solid #e3ebe8',
    borderRadius: '18px',
    padding: '1.15rem 1.25rem',
    boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxInlineSize: '100%', minInlineSize: 0 }}>
      {/* ENCABEZADO DE OBJETIVOS COMERCIALES Y TÚNELES REALES */}
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBlockEnd: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.2rem 0.65rem',
                  borderRadius: '999px',
                  background: '#ecfdf5',
                  color: '#065f46',
                  border: '1px solid #bbf7d0',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                }}
              >
                ● DATOS EN VIVO MONGODB
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.2rem 0.65rem',
                  borderRadius: '999px',
                  background: isAgentView ? '#f0f9ff' : '#f8fafc',
                  color: isAgentView ? '#0369a1' : '#334155',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                }}
              >
                {isAgentView ? '🎯 Modo Comercial · Misiones y Conversión' : '👑 Vista CEO · Control de los 3 Túneles'}
              </span>
            </div>
            <h2 style={{ margin: '0.45rem 0 0.2rem', fontSize: '1.18rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              Túneles de Crecimiento y Objetivos Comerciales IA Condo
            </h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#52616b' }}>
              Supervisión real de <strong>Juntas de Condominio</strong>, <strong>Garitas (QR y pases)</strong> y <strong>Vecinos</strong> conectados directamente a la base de datos operativa.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {!isAgentView && typeof onOpenTab === 'function' && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenTab('condominios')}
                  style={{
                    padding: '0.45rem 0.8rem',
                    borderRadius: '10px',
                    border: '1px solid #d5e2dd',
                    background: '#f8faf9',
                    color: '#0f172a',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  🏢 Ir a Condominios ({summary.totalCondominiums ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTab('garitas')}
                  style={{
                    padding: '0.45rem 0.8rem',
                    borderRadius: '10px',
                    border: '1px solid #d5e2dd',
                    background: '#f8faf9',
                    color: '#0f172a',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  🛡️ Ir a Garitas ({summary.totalGaritas ?? 0})
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              style={{
                padding: '0.45rem 0.85rem',
                borderRadius: '10px',
                border: '1px solid #0f766e',
                background: '#0f766e',
                color: '#ffffff',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: loading ? 'wait' : 'pointer',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Actualizando…' : '🔄 Actualizar'}
            </button>
          </div>
        </div>

        {/* 3 TARJETAS SELECTORAS DE OBJETIVO COMERCIAL */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '0.75rem',
            marginBlockEnd: '1rem',
          }}
        >
          {/* OBJETIVO 3 / B2B: JUNTAS */}
          <button
            type="button"
            onClick={() => handleSwitchFunnel('boards')}
            style={{
              textAlign: 'left',
              padding: '0.95rem 1rem',
              borderRadius: '14px',
              border: activeFunnel === 'boards' ? '2px solid #0f766e' : '1px solid #e3ebe8',
              background: activeFunnel === 'boards' ? '#ecfdf5' : '#f8faf9',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.35rem' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                🏛️ Juntas de Condominio
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                {summary.totalCondominiums ?? 0}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#334155', fontWeight: 600, marginBlockEnd: '0.4rem' }}>
              Alta → Carga (Inmuebles/Gastos/Bancos) → Uso → Pago
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', fontSize: '0.71rem', fontWeight: 700 }}>
              <span style={{ padding: '0.14rem 0.45rem', borderRadius: '999px', background: '#ffffff', color: '#065f46', border: '1px solid #a7f3d0' }}>
                💎 {summary.paidBoards ?? 0} pagando (${summary.mrrBoardsUSD ?? 0}/m)
              </span>
              {(summary.inactiveBoards ?? 0) > 0 && (
                <span style={{ padding: '0.14rem 0.45rem', borderRadius: '999px', background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' }}>
                  ⚠️ {summary.inactiveBoards} inactivas
                </span>
              )}
            </div>
          </button>

          {/* OBJETIVO 2: GARITAS */}
          <button
            type="button"
            onClick={() => handleSwitchFunnel('garitas')}
            style={{
              textAlign: 'left',
              padding: '0.95rem 1rem',
              borderRadius: '14px',
              border: activeFunnel === 'garitas' ? '2px solid #0f766e' : '1px solid #e3ebe8',
              background: activeFunnel === 'garitas' ? '#ecfdf5' : '#f8faf9',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.35rem' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                🛡️ Garitas (QR y Pases)
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                {summary.totalGaritas ?? 0}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#334155', fontWeight: 600, marginBlockEnd: '0.4rem' }}>
              Vinculadas → Activadas → Escaneando QR activamente
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', fontSize: '0.71rem', fontWeight: 700 }}>
              <span style={{ padding: '0.14rem 0.45rem', borderRadius: '999px', background: '#ffffff', color: '#065f46', border: '1px solid #a7f3d0' }}>
                ✅ {summary.activeQrGaritas ?? 0} QR activo
              </span>
              {(summary.pendingGaritas ?? 0) > 0 && (
                <span style={{ padding: '0.14rem 0.45rem', borderRadius: '999px', background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' }}>
                  ⏳ {summary.pendingGaritas} por activar
                </span>
              )}
            </div>
          </button>

          {/* OBJETIVO 1: VECINOS */}
          <button
            type="button"
            onClick={() => handleSwitchFunnel('neighbors')}
            style={{
              textAlign: 'left',
              padding: '0.95rem 1rem',
              borderRadius: '14px',
              border: activeFunnel === 'neighbors' ? '2px solid #0f766e' : '1px solid #e3ebe8',
              background: activeFunnel === 'neighbors' ? '#ecfdf5' : '#f8faf9',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.35rem' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                🏠 Vecinos (Plan Usuarios)
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                {summary.totalNeighbors ?? 0}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#334155', fontWeight: 600, marginBlockEnd: '0.4rem' }}>
              Contactaron → Dados de Alta → Activos → Plan Pago
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', fontSize: '0.71rem', fontWeight: 700 }}>
              <span style={{ padding: '0.14rem 0.45rem', borderRadius: '999px', background: '#ffffff', color: '#0369a1', border: '1px solid #bae6fd' }}>
                👤 {summary.registeredNeighbors ?? 0} dados de alta
              </span>
              <span style={{ padding: '0.14rem 0.45rem', borderRadius: '999px', background: '#ffffff', color: '#065f46', border: '1px solid #a7f3d0' }}>
                💎 {summary.paidNeighbors ?? 0} pagando
              </span>
            </div>
          </button>
        </div>

        {/* MISIONES PRIORITARIAS PARA EQUIPO COMERCIAL (O ALERTAS CEO) */}
        {priorityMissions.length > 0 && (
          <div
            style={{
              background: '#f8faf9',
              border: '1px solid #dbe7e3',
              borderRadius: '14px',
              padding: '0.85rem 1rem',
              marginBlockEnd: '1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBlockEnd: '0.6rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a' }}>
                {isAgentView ? '🎯 Tus Misiones Comerciales Prioritarias Hoy' : '🚨 Foco Comercial Prioritario (Alertas en los 3 Túneles)'}
              </span>
              <span style={{ fontSize: '0.73rem', color: '#64748b', fontWeight: 600 }}>
                Acción directa por WhatsApp para desbloquear activaciones y retención
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.55rem' }}>
              {priorityMissions.map((m) => {
                const waUrl = buildWaLink(m.phoneDigits, m.waMessage);
                return (
                  <div
                    key={m.key}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e3ebe8',
                      borderRadius: '11px',
                      padding: '0.65rem 0.75rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.45rem',
                    }}
                  >
                    <div>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '0.12rem 0.48rem',
                          borderRadius: '999px',
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          background: m.tagBg,
                          color: m.tagColor,
                          marginBlockEnd: '0.28rem',
                        }}
                      >
                        {m.tag}
                      </span>
                      <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a' }}>{m.title}</div>
                      <div style={{ fontSize: '0.73rem', color: '#52616b' }}>{m.subtitle}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      {waUrl ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            flex: 1,
                            textAlign: 'center',
                            padding: '0.34rem 0.55rem',
                            borderRadius: '8px',
                            background: '#059669',
                            color: '#ffffff',
                            textDecoration: 'none',
                            fontSize: '0.73rem',
                            fontWeight: 700,
                          }}
                        >
                          💬 Contactar WhatsApp
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSwitchFunnel(m.funnel)}
                          style={{
                            flex: 1,
                            padding: '0.34rem 0.55rem',
                            borderRadius: '8px',
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            color: '#334155',
                            fontSize: '0.73rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Ver detalle →
                        </button>
                      )}
                      {m.oneTapUrl && (
                        <button
                          type="button"
                          onClick={() => onCopyText && onCopyText(m.oneTapUrl, `🔗 Enlace 1-clic copiado para ${m.title}`)}
                          style={{
                            padding: '0.34rem 0.55rem',
                            borderRadius: '8px',
                            border: '1px solid #d5e2dd',
                            background: '#f8faf9',
                            color: '#0f766e',
                            fontSize: '0.73rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                          title="Copiar enlace 1-clic de la Garita"
                        >
                          🔗
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ETAPAS DEL TÚNEL SELECCIONADO + BUSCADOR */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.6rem',
            marginBlockEnd: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {currentStages.map((st) => {
              const count = st.id === 'all' ? rawItems.length : currentCounts[st.id] || 0;
              const active = stageFilter === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStageFilter(st.id)}
                  style={{
                    padding: '0.38rem 0.72rem',
                    borderRadius: '999px',
                    border: `1px solid ${active ? st.color : st.border}`,
                    background: active ? st.color : st.bg,
                    color: active ? '#ffffff' : st.color,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  <span>{st.label}</span>
                  <span
                    style={{
                      padding: '0.04rem 0.42rem',
                      borderRadius: '999px',
                      background: active ? 'rgba(255,255,255,0.22)' : '#ffffff',
                      color: active ? '#ffffff' : st.color,
                      fontSize: '0.7rem',
                      fontWeight: 800,
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeFunnel === 'boards'
                  ? 'Buscar condominio (ej. Semeruco)...'
                  : activeFunnel === 'garitas'
                  ? 'Buscar garita (ej. Semeruco)...'
                  : 'Buscar vecino o teléfono...'
              }
              style={{
                padding: '0.42rem 0.75rem',
                borderRadius: '10px',
                border: '1px solid #d5e2dd',
                background: '#f8faf9',
                color: '#0f172a',
                fontSize: '0.8rem',
                minWidth: '210px',
                outline: 'none',
              }}
            />
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.76rem',
                fontWeight: 700,
                color: '#334155',
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              <input
                type="checkbox"
                checked={onlyAlerts}
                onChange={(e) => setOnlyAlerts(e.target.checked)}
                style={{ accentColor: '#0f766e' }}
              />
              Solo alertas / por activar
            </label>
          </div>
        </div>

        {/* LISTADO EN VIVO DEL TÚNEL ACTIVO */}
        {loading && !data ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
            Cargando túneles en vivo desde MongoDB…
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            style={{
              padding: '1.8rem 1rem',
              textAlign: 'center',
              background: '#f8faf9',
              borderRadius: '14px',
              border: '1px dashed #cbd5e1',
              color: '#64748b',
              fontSize: '0.85rem',
            }}
          >
            No hay registros que coincidan con este filtro en{' '}
            <strong>
              {activeFunnel === 'boards' ? 'Juntas de Condominio' : activeFunnel === 'garitas' ? 'Garitas' : 'Vecinos'}
            </strong>
            .
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {activeFunnel === 'boards' &&
              filteredItems.map((item) => {
                const st = getStageMeta(BOARD_STAGES, item.stage);
                const waUrl = buildWaLink(item.adminPhoneDigits, getBoardWaMessage(item));
                const checkItems = [
                  { ok: item.checklist?.hasUnits, label: `Inmuebles (${item.metrics?.realUnitsCount || 0})` },
                  { ok: item.checklist?.hasExpenses, label: `Gastos (${item.metrics?.expensesCount || 0})` },
                  {
                    ok: item.checklist?.hasBanks,
                    label: `Bancos (${item.metrics?.accountsCount || 0} ctas · ${item.metrics?.bankMovementsCount || 0} mov)`,
                  },
                  {
                    ok: item.checklist?.hasGarita,
                    label:
                      item.garitas?.length > 0
                        ? `Garita (${item.garitas.map((g) => g.name).join(', ')})`
                        : 'Garita',
                  },
                ];
                return (
                  <div
                    key={item.id}
                    style={{
                      background: '#ffffff',
                      border: item.stage === 'inactive_churn' ? '1px solid #fecaca' : '1px solid #e3ebe8',
                      borderRadius: '14px',
                      padding: '0.9rem 1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                    }}
                  >
                    <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBlockEnd: '0.3rem' }}>
                        <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a' }}>
                          🏢 {item.name}
                        </span>
                        <span
                          style={{
                            padding: '0.15rem 0.55rem',
                            borderRadius: '999px',
                            fontSize: '0.71rem',
                            fontWeight: 800,
                            background: st.bg,
                            color: st.color,
                            border: `1px solid ${st.border}`,
                          }}
                        >
                          {st.label}
                        </span>
                        <span
                          style={{
                            padding: '0.15rem 0.5rem',
                            borderRadius: '999px',
                            fontSize: '0.71rem',
                            fontWeight: 700,
                            background: item.subscription?.status === 'active' ? '#ecfdf5' : '#f1f5f9',
                            color: item.subscription?.status === 'active' ? '#065f46' : '#475569',
                          }}
                        >
                          {item.subscription?.status === 'active'
                            ? `💎 Plan ${String(item.subscription.planId || '').toUpperCase()} ($${item.subscription.monthlyUSD}/mes)`
                            : `Plan ${String(item.subscription?.planId || 'trial').toUpperCase()} · ${item.subscription?.status === 'trial' ? `${item.subscription.trialDaysRemaining}d prueba` : item.subscription?.status}`}
                        </span>
                        {(item.communityOrigin === 'neighbor_pioneer' || item.isClaimedByBoard === false) && (
                          <span
                            style={{
                              padding: '0.16rem 0.58rem',
                              borderRadius: '999px',
                              fontSize: '0.71rem',
                              fontWeight: 800,
                              background: item.isClaimedByBoard === false ? '#fff7ed' : '#ecfdf5',
                              color: item.isClaimedByBoard === false ? '#c2410c' : '#047857',
                              border: `1px solid ${item.isClaimedByBoard === false ? '#fdba74' : '#6ee7b7'}`,
                            }}
                          >
                            🔥 {Number(item.metrics?.pioneerNeighborsCount || item.metrics?.ownersCount || 1)} vecinos activos · {Number(item.metrics?.totalPassesGenerated || item.metrics?.totalInvitations || 0)} pases en garita · {Number(item.metrics?.boardActivationRequests || 0)} solicitudes a la Junta
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: '0.77rem', color: '#52616b', marginBlockEnd: '0.45rem' }}>
                        {item.adminName ? `👤 ${item.adminName}` : '👤 Junta Directiva'}
                        {item.adminPhone ? ` · 📞 ${item.adminPhone}` : ''}
                        {item.serviceZone || item.city ? ` · 📍 ${item.serviceZone || item.city}` : ''}
                        {` · 🕒 Última actividad: ${formatRelativeDate(item.lastActivityAt)}`}
                        {item.metrics?.invitations30d > 0 ? ` · 🎟️ ${item.metrics.invitations30d} pases (30d)` : ''}
                      </div>

                      {/* CHECKLIST 4 PUNTOS DE CARGA */}
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {checkItems.map((ci, idx) => (
                          <span
                            key={idx}
                            style={{
                              padding: '0.18rem 0.55rem',
                              borderRadius: '8px',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              background: ci.ok ? '#ecfdf5' : '#f8fafc',
                              color: ci.ok ? '#065f46' : '#94a3b8',
                              border: `1px solid ${ci.ok ? '#a7f3d0' : '#e2e8f0'}`,
                            }}
                          >
                            {ci.ok ? '✓' : '○'} {ci.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            padding: '0.44rem 0.78rem',
                            borderRadius: '10px',
                            background: '#059669',
                            color: '#ffffff',
                            textDecoration: 'none',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                          }}
                        >
                          💬 WhatsApp Junta
                        </a>
                      )}
                      {!isAgentView && typeof onOpenTab === 'function' && (
                        <button
                          type="button"
                          onClick={() => onOpenTab('condominios')}
                          style={{
                            padding: '0.44rem 0.75rem',
                            borderRadius: '10px',
                            border: '1px solid #d5e2dd',
                            background: '#f8faf9',
                            color: '#0f172a',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          ⚙️ Gestionar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

            {activeFunnel === 'garitas' &&
              filteredItems.map((item) => {
                const st = getStageMeta(GARITA_STAGES, item.stage);
                const waUrl = buildWaLink(item.phoneDigits, getGaritaWaMessage(item));
                return (
                  <div
                    key={item.id}
                    style={{
                      background: '#ffffff',
                      border: item.stage === 'pending_activation' ? '1px solid #fde68a' : item.stage === 'inactive_churn' ? '1px solid #fecaca' : '1px solid #e3ebe8',
                      borderRadius: '14px',
                      padding: '0.9rem 1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                    }}
                  >
                    <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBlockEnd: '0.3rem' }}>
                        <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a' }}>
                          🛡️ {item.name}
                        </span>
                        <span
                          style={{
                            padding: '0.15rem 0.55rem',
                            borderRadius: '999px',
                            fontSize: '0.71rem',
                            fontWeight: 800,
                            background: st.bg,
                            color: st.color,
                            border: `1px solid ${st.border}`,
                          }}
                        >
                          {st.label}
                        </span>
                        <span
                          style={{
                            padding: '0.15rem 0.5rem',
                            borderRadius: '999px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            background: '#f1f5f9',
                            color: '#475569',
                          }}
                        >
                          {item.type === 'community' ? '🏘️ Comunitaria' : '🏠 Exclusiva'}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.77rem', color: '#52616b', marginBlockEnd: '0.45rem' }}>
                        {item.linkedCondoNames?.length > 0
                          ? `🏢 Conjuntos: ${item.linkedCondoNames.join(', ')}`
                          : '🏢 Sin conjunto vinculado'}
                        {item.phone ? ` · 📞 ${item.phone}` : ' · ⚠️ Sin teléfono'}
                        {` · 🕒 Última actividad: ${formatRelativeDate(item.lastActivityAt)}`}
                      </div>

                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <span style={{ padding: '0.18rem 0.55rem', borderRadius: '8px', fontSize: '0.72rem', fontWeight: 700, background: item.scans7d > 0 ? '#ecfdf5' : '#f8fafc', color: item.scans7d > 0 ? '#065f46' : '#64748b', border: '1px solid #e2e8f0' }}>
                          📷 Escaneos 7d: {item.scans7d}
                        </span>
                        <span style={{ padding: '0.18rem 0.55rem', borderRadius: '8px', fontSize: '0.72rem', fontWeight: 700, background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0' }}>
                          📊 Escaneos 30d: {item.scans30d} (Total: {item.totalScans})
                        </span>
                        <span style={{ padding: '0.18rem 0.55rem', borderRadius: '8px', fontSize: '0.72rem', fontWeight: 700, background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0' }}>
                          🎟️ Pases recibidos (30d): {item.invitations30d}
                        </span>
                        <span style={{ padding: '0.18rem 0.55rem', borderRadius: '8px', fontSize: '0.72rem', fontWeight: 700, background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0' }}>
                          👮 Vigilantes: {item.guardsCount} · 👥 Vecinos: {item.linkedUsersCount}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => onCopyText && onCopyText(item.oneTapUrl, `🔗 Enlace 1-clic copiado para ${item.name}`)}
                        style={{
                          padding: '0.44rem 0.72rem',
                          borderRadius: '10px',
                          border: '1px solid #d5e2dd',
                          background: '#f8faf9',
                          color: '#0f766e',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        🔗 Copiar Acceso 1-Clic
                      </button>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            padding: '0.44rem 0.78rem',
                            borderRadius: '10px',
                            background: '#059669',
                            color: '#ffffff',
                            textDecoration: 'none',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                          }}
                        >
                          💬 WhatsApp Garita
                        </a>
                      )}
                      {!isAgentView && typeof onOpenTab === 'function' && (
                        <button
                          type="button"
                          onClick={() => onOpenTab('garitas')}
                          style={{
                            padding: '0.44rem 0.72rem',
                            borderRadius: '10px',
                            border: '1px solid #d5e2dd',
                            background: '#ffffff',
                            color: '#0f172a',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          ⚙️ Abrir
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

            {activeFunnel === 'neighbors' &&
              filteredItems.map((item) => {
                const st = getStageMeta(NEIGHBOR_STAGES, item.stage);
                const waUrl = buildWaLink(item.phoneDigits, getNeighborWaMessage(item));
                return (
                  <div
                    key={item.id}
                    style={{
                      background: '#ffffff',
                      border: item.subscription?.trialExpired ? '1px solid #fde68a' : '1px solid #e3ebe8',
                      borderRadius: '14px',
                      padding: '0.85rem 1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                    }}
                  >
                    <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBlockEnd: '0.28rem' }}>
                        <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>
                          🏠 {item.name}
                        </span>
                        <span
                          style={{
                            padding: '0.15rem 0.55rem',
                            borderRadius: '999px',
                            fontSize: '0.71rem',
                            fontWeight: 800,
                            background: st.bg,
                            color: st.color,
                            border: `1px solid ${st.border}`,
                          }}
                        >
                          {st.label}
                        </span>
                        {item.subscription?.trialExpired && (
                          <span style={{ padding: '0.14rem 0.5rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 800, background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' }}>
                            ⏳ Prueba 30d vencida
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.77rem', color: '#52616b' }}>
                        {item.phone ? `📞 ${item.phone}` : 'Sin teléfono'}
                        {item.condoNames?.length > 0 ? ` · 🏢 ${item.condoNames.join(', ')}` : ''}
                        {` · 🎟️ ${item.invitationsTotal || 0} pases enviados`}
                        {item.linkedGaritasCount > 0 ? ` · 🛡️ ${item.linkedGaritasCount} garita(s)` : ''}
                        {` · 🕒 ${formatRelativeDate(item.lastActivityAt)}`}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            padding: '0.42rem 0.78rem',
                            borderRadius: '10px',
                            background: '#059669',
                            color: '#ffffff',
                            textDecoration: 'none',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                          }}
                        >
                          💬 WhatsApp Vecino
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </section>
  );
}
