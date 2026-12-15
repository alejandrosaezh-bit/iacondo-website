import React, { useState, useEffect, useCallback } from 'react';

const B2B_PLANS = [
  { id: 'free', label: '🌱 Comunidad Gratis ($0/mes)', defaultMonthlyUSD: 0, color: '#1d4ed8', bg: '#eff6ff' },
  { id: 'basic', label: '🏘️ Residencial Básico ($19/mes)', defaultMonthlyUSD: 19, color: '#0f766e', bg: '#f0f9ff' },
  { id: 'pro', label: '⭐ Condominio Pro IA ($39/mes)', defaultMonthlyUSD: 39, color: '#b45309', bg: '#fffbeb' },
  { id: 'enterprise', label: '🏢 Gran Conjunto / Admin ($79+/mes)', defaultMonthlyUSD: 79, color: '#6d28d9', bg: '#f5f3ff' }
];

const SUB_STATUSES = [
  { id: 'trial', label: '🎁 Prueba 30 Días IA Gratis', color: '#6d28d9', bg: '#f5f3ff' },
  { id: 'active', label: '💎 Suscripción B2B Activa', color: '#065f46', bg: '#ecfdf5' },
  { id: 'free', label: '🌱 Plan Gratis Activo', color: '#1d4ed8', bg: '#eff6ff' },
  { id: 'past_due', label: '⚠️ Pago Pendiente', color: '#b45309', bg: '#fffbeb' },
  { id: 'cancelled', label: '⏸️ Pausado / Cancelado', color: '#b91c1c', bg: '#fef2f2' }
];

function formatDate(val) {
  if (!val) return '—';
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '—';
  }
}

function formatDateTime(val) {
  if (!val) return 'Sin registro';
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return 'Sin registro';
    return d.toLocaleString('es-VE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Sin registro';
  }
}

function getDaysLeft(endDate) {
  if (!endDate) return null;
  const ms = new Date(endDate).getTime() - Date.now();
  if (isNaN(ms)) return null;
  return Math.ceil(ms / 86400000);
}

function buildWaUrl(phone, text) {
  const digits = String(phone || '').replace(/\D/g, '');
  let wa = digits;
  if (digits.startsWith('0')) wa = `58${digits.slice(1)}`;
  else if (digits.length === 10) wa = `58${digits}`;
  return `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
}

export default function PanelCondominiumsTab({ apiBase, authFetch, onCountChange }) {
  const [subView, setSubView] = useState('condominiums'); // 'condominiums' | 'phones'
  const [condominiums, setCondominiums] = useState([]);
  const [phoneIdentities, setPhoneIdentities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('todos');
  const [roleFilter, setRoleFilter] = useState('todos');
  const [feedback, setFeedback] = useState(null);

  // Modal de aprobación / actualización de suscripción B2B
  const [editingCondo, setEditingCondo] = useState(null);
  const [subForm, setSubForm] = useState({
    plan: 'pro',
    status: 'active',
    billingCycle: 'monthly',
    monthlyPriceUSD: '39',
    trialDaysExtend: '',
    notes: ''
  });
  const [savingSub, setSavingSub] = useState(false);

  // Auditoría y revocación de seguridad por número telefónico
  const [auditInput, setAuditInput] = useState('');
  const [auditModal, setAuditModal] = useState(null); // { phone, loading, error, data }
  const [revokingPhone, setRevokingPhone] = useState(false);
  const [purgePanelUserOpt, setPurgePanelUserOpt] = useState(false);

  const doFetch = useCallback(
    async (url, opts = {}) => {
      if (typeof authFetch === 'function') {
        return authFetch(url, opts);
      }
      const token = localStorage.getItem('iacondo_panel_token') || '';
      return fetch(url, {
        ...opts,
        headers: {
          ...(opts.headers || {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
    },
    [authFetch]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const [condosRes, phonesRes] = await Promise.all([
        doFetch(`${apiBase}/api/panel/condominiums`),
        doFetch(`${apiBase}/api/panel/phone-identities`)
      ]);

      if (condosRes.status === 401 || phonesRes.status === 401) {
        return;
      }

      const condosData = await condosRes.json().catch(() => ({}));
      const phonesData = await phonesRes.json().catch(() => ({}));

      const condoList = Array.isArray(condosData.condominiums)
        ? condosData.condominiums
        : Array.isArray(condosData.items)
        ? condosData.items
        : Array.isArray(condosData.data)
        ? condosData.data
        : [];

      const phoneList = Array.isArray(phonesData.identities)
        ? phonesData.identities
        : Array.isArray(phonesData.phoneIdentities)
        ? phonesData.phoneIdentities
        : Array.isArray(phonesData.items)
        ? phonesData.items
        : Array.isArray(phonesData.data)
        ? phonesData.data
        : [];

      setCondominiums(condoList);
      setPhoneIdentities(phoneList);
      if (typeof onCountChange === 'function') {
        onCountChange(condoList.length);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'No se pudieron cargar condominios ni teléfonos verificados.' });
    } finally {
      setLoading(false);
    }
  }, [apiBase, doFetch, onCountChange]);

  const handleImpersonateCondo = async (condo) => {
    setFeedback(null);
    try {
      const res = await doFetch(`${apiBase}/api/panel/condominiums/${condo._id}/impersonate`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.appUrl) {
        setFeedback({ type: 'error', text: data?.error || 'No se pudo generar acceso de administrador.' });
        return;
      }
      window.open(data.appUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Error abriendo sesión de administrador.' });
    }
  };

  const handleDeleteCondo = async (condo) => {
    const typed = window.prompt(
      `⚠️ Vas a ELIMINAR permanentemente el condominio "${condo.name}" y todos sus inmuebles, pagos, recibos y usuarios.\n\nPara confirmar, escribe exactamente: ${condo.name}`
    );
    if (typed === null) return;
    if (typed.trim().toLowerCase() !== String(condo.name || '').trim().toLowerCase()) {
      setFeedback({ type: 'error', text: 'El nombre escrito no coincide. Eliminación cancelada.' });
      return;
    }
    setFeedback(null);
    try {
      const res = await doFetch(`${apiBase}/api/panel/condominiums/${condo._id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setFeedback({ type: 'error', text: data?.error || 'No se pudo eliminar el condominio.' });
        return;
      }
      setFeedback({ type: 'success', text: `🗑️ Condominio "${condo.name}" eliminado correctamente.` });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Error eliminando condominio.' });
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openSubscriptionModal = (condo) => {
    const sub = condo.subscription || {};
    const currentPlan = sub.planId || sub.plan || condo.plan || 'free';
    const currentStatus = sub.status || condo.subscriptionStatus || (sub.trialEndsAt ? 'trial' : 'free');
    const planMeta = B2B_PLANS.find((p) => p.id === currentPlan) || B2B_PLANS[0];
    setEditingCondo(condo);
    setSubForm({
      plan: currentPlan,
      status: currentStatus,
      billingCycle: sub.billingCycle || 'monthly',
      monthlyPriceUSD: String(sub.monthlyPriceUSD ?? sub.monthlyFeeUSD ?? planMeta.defaultMonthlyUSD),
      trialDaysExtend: '',
      notes: sub.notes || ''
    });
  };

  const handleSaveSubscription = async (e) => {
    e.preventDefault();
    if (!editingCondo) return;
    const condoId = editingCondo._id || editingCondo.id;
    setSavingSub(true);
    setFeedback(null);
    try {
      const payload = {
        planId: subForm.plan,
        plan: subForm.plan,
        status: subForm.status,
        billingCycle: subForm.billingCycle,
        monthlyPriceUSD: Number(subForm.monthlyPriceUSD) || 0,
        monthlyFeeUSD: Number(subForm.monthlyPriceUSD) || 0,
        notes: subForm.notes.trim()
      };
      if (Number(subForm.trialDaysExtend) > 0) {
        payload.trialDaysExtend = Number(subForm.trialDaysExtend);
        payload.trialEndsAt = new Date(Date.now() + Number(subForm.trialDaysExtend) * 86400000).toISOString();
      }

      const res = await doFetch(`${apiBase}/api/panel/condominiums/${encodeURIComponent(condoId)}/subscription`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.status === 401) return;
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Error actualizando suscripción B2B.');
      }
      setFeedback({ type: 'success', text: `✅ Suscripción de "${editingCondo.name}" actualizada (${subForm.plan.toUpperCase()} · ${subForm.status}).` });
      setEditingCondo(null);
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'No se pudo actualizar la suscripción.' });
    } finally {
      setSavingSub(false);
    }
  };

  const handleAuditPhone = async (rawPhone) => {
    const clean = String(rawPhone || '').trim();
    if (!clean) return;
    setPurgePanelUserOpt(false);
    setAuditModal({ phone: clean, loading: true, error: null, data: null });
    try {
      const res = await doFetch(`${apiBase}/api/panel/phone-audit/${encodeURIComponent(clean)}`);
      if (res.status === 401) {
        setAuditModal(null);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || data.message || 'No se pudo auditar el número telefónico.');
      }
      setAuditModal({ phone: data.phoneE164 || clean, loading: false, error: null, data });
    } catch (err) {
      setAuditModal({ phone: clean, loading: false, error: err.message || 'Error auditando el número.', data: null });
    }
  };

  const handleRevokePhone = async (rawPhone, { purgePanelUser = false } = {}) => {
    const clean = String(rawPhone || '').trim();
    if (!clean) return;
    const confirmed = window.confirm(
      `¿Seguro que deseas REVOCAR TODAS las vinculaciones de ${clean}?\n\nEsto eliminará su teléfono de usuarios, inmuebles, juntas de condominio, garitas, accesos al portón GSM, pases activos, identidad OTP y sesiones de los Agentes IA (Sofía y Carlos)${purgePanelUser ? ', incluyendo su teléfono en usuarios del Panel Corporativo' : ''}.`
    );
    if (!confirmed) return;

    setRevokingPhone(true);
    setFeedback(null);
    try {
      const res = await doFetch(`${apiBase}/api/panel/phone-revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: clean,
          revokeGlobal: true,
          purgePanelUser: Boolean(purgePanelUser),
          reason: 'panel_security_revocation'
        })
      });
      if (res.status === 401) return;
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || data.message || 'No se pudo revocar el número telefónico.');
      }
      const c = data.counts || {};
      setFeedback({
        type: 'success',
        text: `🚫 Revocación completada para ${data.phoneE164 || clean}: ${c.usersCleared || 0} usuario(s), ${c.apartmentsUpdated || 0} inmueble(s), ${c.condominiumsUpdated || 0} condominio(s), ${c.garitasUpdated || 0} garita(s), ${c.gateAccessesRemoved || 0} acceso(s) portón y ${c.agentSessionsCleared || 0} sesión(es) de Agentes IA purgados.`
      });
      await loadData();
      if (auditModal) {
        await handleAuditPhone(data.phoneE164 || clean);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Error al revocar el teléfono.' });
    } finally {
      setRevokingPhone(false);
    }
  };

  const normalizedSearch = search.trim().toLowerCase();

  const filteredCondos = condominiums.filter((c) => {
    const plan = (c.subscription?.planId || c.subscription?.plan || c.plan || 'free').toLowerCase();
    const status = (c.subscription?.status || c.subscriptionStatus || 'free').toLowerCase();
    const planOk =
      planFilter === 'todos' ||
      (planFilter === 'trial' ? status === 'trial' : plan === planFilter);
    if (!planOk) return false;
    if (!normalizedSearch) return true;
    const hay = `${c.name || ''} ${c.city || ''} ${c.serviceZone || ''} ${c.subdomain || ''} ${c.adminPhone || c.ownerPhone || ''}`.toLowerCase();
    return hay.includes(normalizedSearch);
  });

  const filteredPhones = phoneIdentities.filter((p) => {
    const rolesJoined = Array.isArray(p.rolesDiscovered) ? p.rolesDiscovered.join(' ') : '';
    const roleRaw = `${p.roleIntent || ''} ${p.role || ''} ${p.profileType || ''} ${rolesJoined}`.toLowerCase();
    const isGarita = roleRaw.includes('garita') || roleRaw.includes('guard') || (Array.isArray(p.garitas) && p.garitas.length > 0);
    const isBoard = roleRaw.includes('board') || roleRaw.includes('junta') || roleRaw.includes('admin');
    const roleOk =
      roleFilter === 'todos' ||
      (roleFilter === 'garita' && isGarita) ||
      (roleFilter === 'junta' && isBoard) ||
      (roleFilter === 'usuario' && !isGarita && !isBoard);
    if (!roleOk) return false;
    if (!normalizedSearch) return true;
    const hay = `${p.phoneE164 || p.phone || ''} ${p.fullName || p.name || ''} ${roleRaw}`.toLowerCase();
    return hay.includes(normalizedSearch);
  });

  const activePaidCount = condominiums.filter((c) => {
    const st = (c.subscription?.status || c.subscriptionStatus || '').toLowerCase();
    const pl = (c.subscription?.planId || c.subscription?.plan || c.plan || 'free').toLowerCase();
    return st === 'active' && pl !== 'free';
  }).length;
  const trialCondosCount = condominiums.filter((c) => (c.subscription?.status || c.subscriptionStatus || '').toLowerCase() === 'trial').length;
  const garitasLinkedCount = condominiums.filter((c) => (c.garitasCount || (Array.isArray(c.garitas) ? c.garitas.length : 0) || (c.garitaPhone ? 1 : 0)) > 0).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* HEADER + SUBTABS */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #a7f3d0',
          borderRadius: '16px',
          padding: '1.15rem 1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '900', color: '#0f172a' }}>
              🏢 Condominios Reales, Suscripciones B2B y Teléfonos Verificados (B2C / Garitas)
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#52616b' }}>
              Supervisa los condominios creados desde el onboarding progresivo, aprueba planes B2B y sigue el estado de los 30 días gratis de IA por teléfono.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={async () => {
                setFeedback(null);
                try {
                  const res = await doFetch(`${apiBase}/api/panel/sofia/run-followups`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ dryRun: true, forceOutsideHours: true, maxPerRun: 25 })
                  });
                  if (res.status === 401) return;
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) throw new Error(data.error || 'Error simulando seguimiento');
                  setFeedback({
                    type: 'success',
                    text: `🤖 Simulación Sofía (30d): ${data.processed || 0} contactos listos para hito (hora VET: ${data.vetHour ?? '—'}h).`
                  });
                } catch (err) {
                  setFeedback({ type: 'error', text: err.message });
                }
              }}
              style={{
                padding: '0.52rem 0.85rem',
                borderRadius: '9px',
                border: '1px solid #a7f3d0',
                background: '#ecfdf5',
                color: '#065f46',
                fontWeight: '800',
                fontSize: '0.78rem',
                cursor: 'pointer'
              }}
            >
              🤖 Simular Seguimiento Sofía
            </button>
            <button
              type="button"
              onClick={loadData}
              style={{
                padding: '0.52rem 0.9rem',
                borderRadius: '9px',
                border: '1px solid #a7f3d0',
                background: '#ecfdf5',
                color: '#0f766e',
                fontWeight: '800',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              {loading ? '⏳ Actualizando...' : '🔄 Sincronizar'}
            </button>
          </div>
        </div>

        {/* KPIs rápidos */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: '0.65rem' }}>
          {[
            { label: 'Condominios Reales', value: condominiums.length, color: '#0f766e' },
            { label: 'En Prueba 30d IA', value: trialCondosCount, color: '#6d28d9' },
            { label: 'Suscripciones B2B Pagas', value: activePaidCount, color: '#065f46' },
            { label: 'Con Garita Conectada', value: garitasLinkedCount, color: '#b45309' },
            { label: 'Teléfonos OTP Verificados', value: phoneIdentities.length, color: '#065f46' }
          ].map((k, i) => (
            <div key={i} style={{ background: '#f8faf9', border: '1px solid #d5e2dd', borderRadius: '11px', padding: '0.72rem 0.85rem' }}>
              <div style={{ fontSize: '0.7rem', color: '#52616b', fontWeight: '700', textTransform: 'uppercase' }}>{k.label}</div>
              <div style={{ fontSize: '1.35rem', fontWeight: '900', color: k.color, marginTop: '0.15rem' }}>{k.value}</div>
            </div>
          ))}
        </div>

        {/* Selector de Subvista + Búsqueda */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setSubView('condominiums')}
              style={{
                padding: '0.5rem 0.9rem',
                borderRadius: '9px',
                border: subView === 'condominiums' ? '1px solid #38bdf8' : '1px solid #d5e2dd',
                background: subView === 'condominiums' ? '#ecfdf5' : '#ffffff',
                color: subView === 'condominiums' ? '#065f46' : '#52616b',
                fontWeight: '800',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              🏢 Condominios B2B ({condominiums.length})
            </button>
            <button
              type="button"
              onClick={() => setSubView('phones')}
              style={{
                padding: '0.5rem 0.9rem',
                borderRadius: '9px',
                border: subView === 'phones' ? '1px solid #10b981' : '1px solid #d5e2dd',
                background: subView === 'phones' ? '#ecfdf5' : '#ffffff',
                color: subView === 'phones' ? '#065f46' : '#52616b',
                fontWeight: '800',
                fontSize: '0.8rem',
                cursor: 'pointer'
              }}
            >
              📲 Teléfonos Verificados B2C / Junta / Garita ({phoneIdentities.length})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', flex: '1 1 260px', justifyContent: 'flex-end' }}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={subView === 'condominiums' ? '🔍 Buscar condominio, zona o teléfono...' : '🔍 Buscar teléfono E164 o nombre...'}
              style={{
                padding: '0.5rem 0.8rem',
                borderRadius: '9px',
                border: '1px solid #d5e2dd',
                background: '#f8faf9',
                color: '#0f172a',
                fontSize: '0.8rem',
                flex: '1 1 200px',
                maxWidth: '320px'
              }}
            />
            {subView === 'condominiums' ? (
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                style={{ padding: '0.5rem 0.7rem', borderRadius: '9px', border: '1px solid #d5e2dd', background: '#f8faf9', color: '#0f172a', fontSize: '0.8rem' }}
              >
                <option value="todos">Todos los planes</option>
                <option value="trial">🎁 En Prueba 30d</option>
                <option value="free">🌱 Plan Gratis</option>
                <option value="basic">🏘️ Básico ($19)</option>
                <option value="pro">⭐ Pro IA ($39)</option>
                <option value="enterprise">🏢 Enterprise ($79+)</option>
              </select>
            ) : (
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                style={{ padding: '0.5rem 0.7rem', borderRadius: '9px', border: '1px solid #d5e2dd', background: '#f8faf9', color: '#0f172a', fontSize: '0.8rem' }}
              >
                <option value="todos">Todos los perfiles</option>
                <option value="usuario">🏡 Usuario / Vecino (B2C)</option>
                <option value="junta">🏛️ Junta Directiva</option>
                <option value="garita">🛡️ Garita / Vigilancia</option>
              </select>
            )}
          </div>
        </div>
      </div>

      {/* FEEDBACK */}
      {feedback && (
        <div
          style={{
            padding: '0.78rem 1rem',
            borderRadius: '10px',
            border: `1px solid ${feedback.type === 'error' ? 'rgba(239, 68, 68, 0.5)' : 'rgba(16, 185, 129, 0.5)'}`,
            background: feedback.type === 'error' ? '#fef2f2' : '#ecfdf5',
            color: feedback.type === 'error' ? '#b91c1c' : '#065f46',
            fontSize: '0.82rem',
            fontWeight: '700',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: '900' }}>✕</button>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '2.5rem', color: '#52616b', background: '#ffffff', borderRadius: '14px' }}>
          ⏳ Cargando datos reales de IA Condo...
        </div>
      ) : subView === 'condominiums' ? (
        filteredCondos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem', color: '#52616b', background: '#ffffff', borderRadius: '14px', border: '1px dashed #d5e2dd' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>🏢</div>
            <div style={{ fontWeight: '800', color: '#0f172a' }}>No se encontraron condominios con este filtro.</div>
            <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
              Los condominios creados desde el onboarding progresivo en <strong>iacondo.com</strong> aparecerán automáticamente aquí.
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 330px), 1fr))', gap: '1rem' }}>
            {filteredCondos.map((c) => {
              const cid = c._id || c.id;
              const sub = c.subscription || {};
              const planId = (sub.planId || sub.plan || c.plan || 'free').toLowerCase();
              const statusId = (sub.status || c.subscriptionStatus || (sub.trialEndsAt ? 'trial' : 'free')).toLowerCase();
              const planMeta = B2B_PLANS.find((p) => p.id === planId) || B2B_PLANS[0];
              const statusMeta = SUB_STATUSES.find((s) => s.id === statusId) || SUB_STATUSES[2];
              const trialDaysLeft = getDaysLeft(sub.trialEndsAt || c.trialEndsAt);
              const garitasList = Array.isArray(c.garitas) ? c.garitas : [];
              const garitaCount = c.garitasCount ?? garitasList.length ?? (c.garitaPhone ? 1 : 0);
              const totalUnits = Number(c.realUnitsCount ?? c.unitsCount ?? c.totalUnits ?? 0);
              const activeUnits = Number(c.activeUnitsCount ?? 0);
              const ownersCount = Number(c.linkedContacts?.ownersCount ?? 0);
              const authorizedCount = Number(c.linkedContacts?.authorizedCount ?? 0);
              const totalLinkedContacts = Number(c.linkedContacts?.total ?? (ownersCount + authorizedCount));
              const lastSessionAt = c.lastBoardSessionAt || c.lastAnySessionAt || null;
              const lastSessionBy = c.lastBoardSessionAt ? (c.lastBoardSessionBy || 'Junta') : (c.lastAnySessionBy ? `${c.lastAnySessionBy} (Vecino)` : '');
              const hasPhone = Boolean(c.adminPhone || c.ownerPhone || c.contactPhone);

              return (
                <div
                  key={cid}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #a7f3d0',
                    borderRadius: '14px',
                    padding: '1.05rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.68rem'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem', marginBottom: '0.45rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0, flex: 1 }}>
                        {c.logoUrl ? (
                          <img
                            src={c.logoUrl}
                            alt={c.name || 'Logo condominio'}
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '10px',
                              objectFit: 'cover',
                              border: '1px solid #d5e2dd',
                              flexShrink: 0,
                              background: '#f8fafc'
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '10px',
                              background: '#f1f5f9',
                              border: '1px solid #e2e8f0',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '1.15rem',
                              flexShrink: 0
                            }}
                          >
                            🏢
                          </div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: '900', fontSize: '0.98rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {c.name || 'Condominio sin nombre'}
                          </div>
                          <div style={{ fontSize: '0.73rem', color: '#52616b', marginTop: '0.12rem' }}>
                            {totalUnits > 0 ? `${totalUnits} viviendas` : '— viviendas'}
                            {c.city || c.serviceZone ? ` · 📍 ${c.city || c.serviceZone}` : ''}
                            {c.createdAt ? ` · Alta: ${formatDate(c.createdAt)}` : ''}
                          </div>
                        </div>
                      </div>
                      {c.hasDemoData && (
                        <span style={{ fontSize: '0.64rem', fontWeight: '900', padding: '0.16rem 0.48rem', borderRadius: '999px', background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', flexShrink: 0 }}>
                          CON DEMO
                        </span>
                      )}
                    </div>

                    {(c.communityOrigin === 'neighbor_pioneer' || c.isClaimedByBoard === false) && (
                      <div
                        style={{
                          background: c.isClaimedByBoard === false ? 'linear-gradient(135deg, #fff7ed, #fef3c7)' : '#ecfdf5',
                          border: `1px solid ${c.isClaimedByBoard === false ? '#fdba74' : '#6ee7b7'}`,
                          borderRadius: '10px',
                          padding: '0.48rem 0.65rem',
                          marginBottom: '0.5rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.2rem',
                        }}
                      >
                        <div style={{ fontSize: '0.7rem', fontWeight: '900', color: c.isClaimedByBoard === false ? '#c2410c' : '#047857' }}>
                          {c.isClaimedByBoard === false
                            ? '🌱 INICIADO POR VECINOS · PENDIENTE RECLAMAR POR JUNTA'
                            : '🌱 INICIADO POR VECINOS · ✅ YA RECLAMADO POR JUNTA'}
                        </div>
                        <div style={{ fontSize: '0.73rem', fontWeight: '800', color: '#0f172a' }}>
                          🔥 {Number(c.pioneerNeighborsCount || ownersCount || 1)} vecinos activos · {Number(c.totalPassesGenerated || 0)} pases en garita · {Number(c.boardActivationRequests || 0)} solicitudes a la Junta
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.58rem' }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: '800', padding: '0.18rem 0.52rem', borderRadius: '999px', background: planMeta.bg, color: planMeta.color }}>
                        {planMeta.label}
                      </span>
                      <span style={{ fontSize: '0.7rem', fontWeight: '800', padding: '0.18rem 0.52rem', borderRadius: '999px', background: statusMeta.bg, color: statusMeta.color }}>
                        {statusMeta.label}
                      </span>
                    </div>

                    <div style={{ background: '#f8faf9', borderRadius: '10px', padding: '0.62rem 0.74rem', fontSize: '0.76rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '0.24rem' }}>
                      <div>
                        🎁 <strong>Prueba 30 Días:</strong>{' '}
                        {trialDaysLeft !== null ? (
                          <span style={{ color: trialDaysLeft <= 5 ? '#b91c1c' : '#065f46', fontWeight: '800' }}>
                            {trialDaysLeft > 0 ? `Quedan ${trialDaysLeft} días (vence ${formatDate(sub.trialEndsAt || c.trialEndsAt)})` : `Vencida el ${formatDate(sub.trialEndsAt || c.trialEndsAt)}`}
                          </span>
                        ) : (
                          'No aplica / Por iniciar'
                        )}
                      </div>
                      <div>
                        🏠 <strong>Inmuebles activos:</strong> {activeUnits} / {totalUnits}
                        {Number(c.demoUnitsCount || 0) > 0 ? ` (+${c.demoUnitsCount} demo)` : ''}
                      </div>
                      <div>
                        👥 <strong>Contactos vinculados:</strong> {totalLinkedContacts}{' '}
                        <span style={{ color: '#475569' }}>
                          ({ownersCount} prop. · {authorizedCount} aut.)
                        </span>
                      </div>
                      <div>
                        🕒 <strong>Última sesión {c.lastBoardSessionAt ? 'Junta' : 'sistema'}:</strong>{' '}
                        <span style={{ color: lastSessionAt ? '#0f172a' : '#94a3b8', fontWeight: lastSessionAt ? '700' : '500' }}>
                          {formatDateTime(lastSessionAt)}
                        </span>
                        {lastSessionBy ? ` (${lastSessionBy})` : ''}
                      </div>
                      <div>
                        🛡️ <strong>Garitas vinculadas:</strong> {garitaCount}
                        {c.garitaPhone ? ` (${c.garitaPhone})` : ''}
                      </div>
                      {hasPhone && (
                        <div>
                          📞 <strong>Contacto Junta:</strong> {c.adminName || c.ownerName || 'Responsable'} ({c.adminPhone || c.ownerPhone || c.contactPhone})
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '0.4rem',
                      paddingTop: '0.45rem',
                      borderTop: '1px solid #d5e2dd'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => openSubscriptionModal(c)}
                      title="Aprobar / Cambiar Plan B2B"
                      style={{
                        width: '100%',
                        minWidth: 0,
                        padding: '0.44rem 0.5rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #0b5d40 0%, #0f766e 100%)',
                        color: '#fff',
                        fontWeight: '800',
                        fontSize: '0.74rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.28rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        boxSizing: 'border-box'
                      }}
                    >
                      <span>💎</span>
                      <span>Plan B2B</span>
                    </button>

                    {hasPhone ? (
                      <a
                        href={buildWaUrl(
                          c.adminPhone || c.ownerPhone || c.contactPhone,
                          `¡Hola! Te escribe Sofía de IA Condo 👋. Vi que ya activaste *${c.name}* en nuestra plataforma. ¿Cómo vas con tus 30 días gratis de IA?`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          width: '100%',
                          minWidth: 0,
                          padding: '0.44rem 0.5rem',
                          borderRadius: '8px',
                          background: '#ecfdf5',
                          border: '1px solid rgba(37, 211, 102, 0.45)',
                          color: '#065f46',
                          fontWeight: '800',
                          fontSize: '0.74rem',
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.28rem',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          boxSizing: 'border-box'
                        }}
                      >
                        <span>💬</span>
                        <span>WhatsApp</span>
                      </a>
                    ) : (
                      <span
                        style={{
                          width: '100%',
                          minWidth: 0,
                          padding: '0.44rem 0.5rem',
                          borderRadius: '8px',
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          color: '#94a3b8',
                          fontWeight: '700',
                          fontSize: '0.74rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.28rem',
                          whiteSpace: 'nowrap',
                          boxSizing: 'border-box'
                        }}
                      >
                        <span>💬</span>
                        <span>Sin Tel.</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleImpersonateCondo(c)}
                      title="Abrir app.iacondo.com como Administrador de este condominio"
                      style={{
                        width: '100%',
                        minWidth: 0,
                        padding: '0.44rem 0.5rem',
                        borderRadius: '8px',
                        background: 'rgba(56, 189, 248, 0.14)',
                        border: '1px solid rgba(56, 189, 248, 0.45)',
                        color: '#0284c7',
                        fontWeight: '800',
                        fontSize: '0.74rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.28rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        boxSizing: 'border-box'
                      }}
                    >
                      <span>👁️</span>
                      <span>Entrar Admin</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteCondo(c)}
                      title="Eliminar condominio de prueba"
                      style={{
                        width: '100%',
                        minWidth: 0,
                        padding: '0.44rem 0.5rem',
                        borderRadius: '8px',
                        background: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239, 68, 68, 0.42)',
                        color: '#dc2626',
                        fontWeight: '800',
                        fontSize: '0.74rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.28rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        boxSizing: 'border-box'
                      }}
                    >
                      <span>🗑️</span>
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {/* BARRA DE AUDITORÍA Y REVOCACIÓN DE SEGURIDAD POR TELÉFONO */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid rgba(248, 113, 113, 0.35)',
              borderRadius: '14px',
              padding: '0.95rem 1.1rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem'
            }}
          >
            <div>
              <div style={{ fontWeight: '900', color: '#0f172a', fontSize: '0.92rem' }}>
                🛡️ Auditoría y Revocación de Seguridad por Teléfono
              </div>
              <div style={{ fontSize: '0.76rem', color: '#52616b', marginTop: '0.15rem' }}>
                Consulta en vivo todas las vinculaciones de cualquier número (condominios, juntas, garitas, portones GSM, panel y sesiones IA) o revócalo en cascada.
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (auditInput.trim()) handleAuditPhone(auditInput.trim());
              }}
              style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}
            >
              <input
                type="text"
                value={auditInput}
                onChange={(e) => setAuditInput(e.target.value)}
                placeholder="Ej. +34651626150 o +584122537239"
                style={{
                  padding: '0.52rem 0.8rem',
                  borderRadius: '9px',
                  border: '1px solid #d5e2dd',
                  background: '#f8faf9',
                  color: '#0f172a',
                  fontSize: '0.8rem',
                  minWidth: '230px'
                }}
              />
              <button
                type="submit"
                disabled={!auditInput.trim()}
                style={{
                  padding: '0.52rem 0.9rem',
                  borderRadius: '9px',
                  border: '1px solid #a7f3d0',
                  background: '#ecfdf5',
                  color: '#0f766e',
                  fontWeight: '800',
                  fontSize: '0.78rem',
                  cursor: auditInput.trim() ? 'pointer' : 'not-allowed'
                }}
              >
                🔍 Auditar Vínculos
              </button>
            </form>
          </div>

          {filteredPhones.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', color: '#52616b', background: '#ffffff', borderRadius: '14px', border: '1px dashed #d5e2dd' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>📲</div>
              <div style={{ fontWeight: '800', color: '#0f172a' }}>Aún no hay teléfonos verificados en este filtro.</div>
              <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                Cada Vecino, Miembro de Junta o Garita que valide su OTP de 6 dígitos aparecerá aquí para seguimiento de Sofía IA.
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 310px), 1fr))', gap: '0.9rem' }}>
              {filteredPhones.map((p, idx) => {
                const phone = p.phoneE164 || p.phone || '—';
                const rolesJoined = Array.isArray(p.rolesDiscovered) ? p.rolesDiscovered.join(' ') : '';
                const roleRaw = `${p.roleIntent || ''} ${p.role || ''} ${p.profileType || ''} ${rolesJoined || 'usuario'}`.toLowerCase();
                const isGarita = roleRaw.includes('garita') || roleRaw.includes('guard') || (Array.isArray(p.garitas) && p.garitas.length > 0);
                const isBoard = roleRaw.includes('board') || roleRaw.includes('junta') || roleRaw.includes('admin');
                const roleBadge = isGarita
                  ? { label: '🛡️ Garita', color: '#6d28d9', bg: 'rgba(167, 139, 250, 0.18)' }
                  : isBoard
                  ? { label: '🏛️ Junta', color: '#0f766e', bg: 'rgba(56, 189, 248, 0.18)' }
                  : { label: '🏡 Usuario B2C', color: '#065f46', bg: '#ecfdf5' };

                const trialEnd = p.userSubscription?.trialEndsAt || p.aiTrialEndsAt || p.trialEndsAt || p.b2cSubscription?.trialEndsAt;
                const daysLeft = getDaysLeft(trialEnd);
                const condosCount = p.condominiumsCount ?? (Array.isArray(p.condominiums) ? p.condominiums.length : 0);
                const garitasCount = p.garitasCount ?? (Array.isArray(p.garitas) ? p.garitas.length : 0);

                return (
                  <div
                    key={p._id || p.id || `${phone}_${idx}`}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #d5e2dd',
                      borderRadius: '14px',
                      padding: '1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.65rem'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
                        <strong style={{ color: '#0f172a', fontSize: '0.95rem' }}>{p.fullName || p.name || 'Teléfono Verificado'}</strong>
                        <span style={{ fontSize: '0.68rem', fontWeight: '900', padding: '0.18rem 0.5rem', borderRadius: '999px', background: roleBadge.bg, color: roleBadge.color }}>
                          {roleBadge.label}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.84rem', fontWeight: '800', color: '#0f766e', marginBottom: '0.4rem' }}>
                        📲 {phone}
                      </div>
                      <div style={{ background: '#f8faf9', borderRadius: '9px', padding: '0.6rem 0.72rem', fontSize: '0.75rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <div>
                          🎁 <strong>30 Días Gratis IA:</strong>{' '}
                          {daysLeft !== null ? (
                            <span style={{ color: daysLeft <= 5 ? '#b91c1c' : '#065f46', fontWeight: '800' }}>
                              {daysLeft > 0 ? `${daysLeft}d restantes (vence ${formatDate(trialEnd)})` : `Vencido (${formatDate(trialEnd)})`}
                            </span>
                          ) : (
                            <span style={{ color: '#b45309' }}>{p.trialStatus || p.b2cSubscription?.status || 'Activo / Verificado'}</span>
                          )}
                        </div>
                        <div>
                          🔗 <strong>Vínculos:</strong> {condosCount} condominio(s) · {garitasCount} garita(s)
                        </div>
                        {p.verifiedAt && <div>✅ Verificado: {formatDate(p.verifiedAt)}</div>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          onClick={() => handleAuditPhone(phone)}
                          style={{
                            flex: 1,
                            padding: '0.46rem 0.6rem',
                            borderRadius: '8px',
                            border: '1px solid #a7f3d0',
                            background: '#ecfdf5',
                            color: '#0f766e',
                            fontWeight: '800',
                            fontSize: '0.74rem',
                            cursor: 'pointer'
                          }}
                        >
                          🔍 Auditar
                        </button>
                        <button
                          type="button"
                          disabled={revokingPhone}
                          onClick={() => handleRevokePhone(phone, { purgePanelUser: false })}
                          style={{
                            flex: 1,
                            padding: '0.46rem 0.6rem',
                            borderRadius: '8px',
                            border: '1px solid #fecaca',
                            background: '#fef2f2',
                            color: '#b91c1c',
                            fontWeight: '800',
                            fontSize: '0.74rem',
                            cursor: 'pointer'
                          }}
                        >
                          🚫 Revocar Todo
                        </button>
                      </div>
                      <a
                        href={buildWaUrl(
                          phone,
                          `¡Hola ${p.fullName || ''}! Te saluda Sofía de IA Condo 👋. Vi que verificaste tu número para disfrutar tus 30 días gratis de Agente IA (pases QR por WhatsApp y alertas de garita). ¿Cómo te ayudo hoy?`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          width: '100%',
                          textAlign: 'center',
                          padding: '0.48rem',
                          borderRadius: '8px',
                          background: '#ecfdf5',
                          border: '1px solid rgba(37, 211, 102, 0.45)',
                          color: '#065f46',
                          fontWeight: '800',
                          fontSize: '0.75rem',
                          textDecoration: 'none'
                        }}
                      >
                        💬 Seguimiento Sofía por WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL DE AUDITORÍA Y REVOCACIÓN DE SEGURIDAD POR TELÉFONO */}
      {auditModal && (
        <div
          onClick={() => setAuditModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: '#ffffff',
            backdropFilter: 'blur(6px)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '88vh',
              overflowY: 'auto',
              background: '#ffffff',
              border: '1.5px solid rgba(56, 189, 248, 0.45)',
              borderRadius: '16px',
              padding: '1.35rem',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.9rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: '900', color: '#0f172a' }}>
                  🛡️ Auditoría en Vivo — {auditModal.phone}
                </h3>
                <div style={{ fontSize: '0.76rem', color: '#52616b', marginTop: '0.15rem' }}>
                  Todas las vinculaciones activas detectadas en la base de datos y agentes IA.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuditModal(null)}
                style={{ background: 'transparent', border: '1px solid #d5e2dd', color: '#334155', borderRadius: '8px', padding: '0.25rem 0.6rem', cursor: 'pointer', fontWeight: '800' }}
              >
                ✕
              </button>
            </div>

            {auditModal.loading ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#52616b' }}>⏳ Auditando vínculos en MongoDB...</div>
            ) : auditModal.error ? (
              <div style={{ padding: '0.9rem', borderRadius: '10px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.84rem', fontWeight: '700' }}>
                ⚠️ {auditModal.error}
              </div>
            ) : auditModal.data ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: '0.5rem' }}>
                  {[
                    { label: 'Usuarios App', value: auditModal.data.summary?.users || 0, color: '#0f766e' },
                    { label: 'Inmuebles', value: auditModal.data.summary?.apartments || 0, color: '#065f46' },
                    { label: 'Condominios/Junta', value: auditModal.data.summary?.condominiums || 0, color: '#b45309' },
                    { label: 'Garitas', value: auditModal.data.summary?.garitas || 0, color: '#6d28d9' },
                    { label: 'Portón GSM', value: auditModal.data.summary?.gateAccesses || 0, color: '#be185d' },
                    { label: 'Panel Corp.', value: auditModal.data.summary?.panelUsers || 0, color: '#c2410c' },
                    { label: 'Sesiones IA', value: auditModal.data.summary?.agentSessions || 0, color: '#b91c1c' },
                    { label: 'PhoneIdentity', value: auditModal.data.summary?.hasPhoneIdentity ? 'Sí' : 'No', color: '#065f46' }
                  ].map((item, idx) => (
                    <div key={idx} style={{ background: '#f8faf9', border: '1px solid #d5e2dd', borderRadius: '10px', padding: '0.55rem 0.65rem' }}>
                      <div style={{ fontSize: '0.66rem', color: '#52616b', fontWeight: '700', textTransform: 'uppercase' }}>{item.label}</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '900', color: item.color }}>{item.value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.78rem', color: '#0f172a' }}>
                  {(auditModal.data.details?.users || []).length > 0 && (
                    <div style={{ background: '#f8faf9', borderRadius: '10px', padding: '0.7rem 0.85rem' }}>
                      <div style={{ fontWeight: '800', color: '#0f766e', marginBottom: '0.3rem' }}>👤 Usuarios App vinculados:</div>
                      {auditModal.data.details.users.map((u) => (
                        <div key={u._id} style={{ padding: '0.18rem 0' }}>
                          • <strong>{u.name || 'Sin nombre'}</strong> ({u.role}) — {u.condominiumId?.name || 'Sin condominio'} {u.apartmentNumber ? `· Unidad ${u.apartmentNumber}` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {(auditModal.data.details?.apartments || []).length > 0 && (
                    <div style={{ background: '#f8faf9', borderRadius: '10px', padding: '0.7rem 0.85rem' }}>
                      <div style={{ fontWeight: '800', color: '#065f46', marginBottom: '0.3rem' }}>🏠 Inmuebles vinculados:</div>
                      {auditModal.data.details.apartments.map((a) => (
                        <div key={a._id} style={{ padding: '0.18rem 0' }}>
                          • <strong>{a.number}</strong> ({a.condominiumId?.name || 'Condominio'}) {a.isBoardMember ? '· 🏛️ Junta' : ''} {a.pendingName ? `· ${a.pendingName}` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {(auditModal.data.details?.condominiums || []).length > 0 && (
                    <div style={{ background: '#f8faf9', borderRadius: '10px', padding: '0.7rem 0.85rem' }}>
                      <div style={{ fontWeight: '800', color: '#b45309', marginBottom: '0.3rem' }}>🏢 Condominios / Junta Directiva:</div>
                      {auditModal.data.details.condominiums.map((c) => (
                        <div key={c._id} style={{ padding: '0.18rem 0' }}>
                          • <strong>{c.name}</strong> {c.matchedBoardMembers?.length ? `· Junta (${c.matchedBoardMembers.map((m) => m.name || m.role).join(', ')})` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {(auditModal.data.details?.garitas || []).length > 0 && (
                    <div style={{ background: '#f8faf9', borderRadius: '10px', padding: '0.7rem 0.85rem' }}>
                      <div style={{ fontWeight: '800', color: '#6d28d9', marginBottom: '0.3rem' }}>🛡️ Garitas vinculadas:</div>
                      {auditModal.data.details.garitas.map((g) => (
                        <div key={g._id} style={{ padding: '0.18rem 0' }}>
                          • <strong>{g.name}</strong> ({g.status || 'activa'}) {g.isGuard ? '· Vigilante' : ''} {g.isLinkedNeighbor ? '· Vecino vinculado' : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {(auditModal.data.details?.gateAccesses || []).length > 0 && (
                    <div style={{ background: '#f8faf9', borderRadius: '10px', padding: '0.7rem 0.85rem' }}>
                      <div style={{ fontWeight: '800', color: '#be185d', marginBottom: '0.3rem' }}>🚪 Accesos al Portón GSM:</div>
                      {auditModal.data.details.gateAccesses.map((ga) => (
                        <div key={ga._id} style={{ padding: '0.18rem 0' }}>
                          • <strong>{ga.alias || ga.phoneNumber}</strong> — {ga.condominiumId?.name || 'Condominio'} {ga.apartmentId?.number ? `· Unidad ${ga.apartmentId.number}` : ''} {ga.slotNumber ? `· Slot #${ga.slotNumber}` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {(auditModal.data.details?.panelUsers || []).length > 0 && (
                    <div style={{ background: '#f8faf9', borderRadius: '10px', padding: '0.7rem 0.85rem' }}>
                      <div style={{ fontWeight: '800', color: '#c2410c', marginBottom: '0.3rem' }}>💼 Usuarios del Panel Corporativo:</div>
                      {auditModal.data.details.panelUsers.map((pu) => (
                        <div key={pu.id || pu._id} style={{ padding: '0.18rem 0' }}>
                          • <strong>{pu.name}</strong> ({pu.email}) · Rol: {pu.role} · {pu.active ? 'Activo' : 'Inactivo'}
                        </div>
                      ))}
                    </div>
                  )}

                  {(auditModal.data.details?.agentSessions || []).length > 0 && (
                    <div style={{ background: '#f8faf9', borderRadius: '10px', padding: '0.7rem 0.85rem' }}>
                      <div style={{ fontWeight: '800', color: '#b91c1c', marginBottom: '0.3rem' }}>🤖 Sesiones activas en Agentes IA (Sofía / Carlos):</div>
                      {auditModal.data.details.agentSessions.map((s) => (
                        <div key={s._id} style={{ padding: '0.18rem 0' }}>
                          • JID: <code>{s._id}</code> · Junta: {s.isBoardAdmin ? 'Sí' : 'No'} · Condominio: {s.boardMemberProfile?.condoName || s.residentContext?.condoName || 'Sin vínculo'}
                        </div>
                      ))}
                    </div>
                  )}

                  {(auditModal.data.summary?.users || 0) === 0 &&
                    (auditModal.data.summary?.apartments || 0) === 0 &&
                    (auditModal.data.summary?.condominiums || 0) === 0 &&
                    (auditModal.data.summary?.garitas || 0) === 0 &&
                    (auditModal.data.summary?.gateAccesses || 0) === 0 &&
                    (auditModal.data.summary?.panelUsers || 0) === 0 &&
                    (auditModal.data.summary?.agentSessions || 0) === 0 &&
                    !auditModal.data.summary?.hasPhoneIdentity && (
                      <div style={{ padding: '0.9rem', borderRadius: '10px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontWeight: '800', textAlign: 'center' }}>
                        ✅ Este número está 100% limpio: no tiene vinculaciones en condominios, garitas, portones, panel ni sesiones IA.
                      </div>
                    )}
                </div>

                <div style={{ borderTop: '1px solid #d5e2dd', paddingTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={purgePanelUserOpt}
                      onChange={(e) => setPurgePanelUserOpt(e.target.checked)}
                    />
                    También desvincular este WhatsApp de los usuarios del Panel Corporativo
                  </label>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => handleAuditPhone(auditModal.phone)}
                      style={{ padding: '0.55rem 0.9rem', borderRadius: '8px', border: '1px solid #a7f3d0', background: '#ecfdf5', color: '#0f766e', fontWeight: '800', fontSize: '0.78rem', cursor: 'pointer' }}
                    >
                      🔄 Re-Auditar
                    </button>
                    <button
                      type="button"
                      disabled={revokingPhone}
                      onClick={() => handleRevokePhone(auditModal.phone, { purgePanelUser: purgePanelUserOpt })}
                      style={{ padding: '0.55rem 1rem', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: '#fff', fontWeight: '900', fontSize: '0.78rem', cursor: 'pointer' }}
                    >
                      {revokingPhone ? '⏳ Revocando...' : '🚫 Revocar TODAS las Vinculaciones y Agentes IA'}
                    </button>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* MODAL APROBAR / ACTUALIZAR SUSCRIPCIÓN B2B */}
      {editingCondo && (
        <div
          onClick={() => setEditingCondo(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: '#ffffff',
            backdropFilter: 'blur(6px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '540px',
              background: '#ffffff',
              border: '1.5px solid rgba(56, 189, 248, 0.45)',
              borderRadius: '16px',
              padding: '1.35rem',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: '900', color: '#0f172a' }}>
                💎 Suscripción B2B — {editingCondo.name}
              </h3>
              <button type="button" onClick={() => setEditingCondo(null)} style={{ background: 'transparent', border: '1px solid #d5e2dd', color: '#334155', borderRadius: '8px', padding: '0.25rem 0.55rem', cursor: 'pointer', fontWeight: '800' }}>✕</button>
            </div>

            <form onSubmit={handleSaveSubscription} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#52616b', marginBottom: '0.28rem' }}>Plan B2B Oficial</label>
                <select
                  value={subForm.plan}
                  onChange={(e) => {
                    const nextPlan = e.target.value;
                    const meta = B2B_PLANS.find((p) => p.id === nextPlan);
                    setSubForm((prev) => ({
                      ...prev,
                      plan: nextPlan,
                      monthlyPriceUSD: meta ? String(meta.defaultMonthlyUSD) : prev.monthlyPriceUSD
                    }));
                  }}
                  style={{ width: '100%', padding: '0.62rem', borderRadius: '8px', border: '1px solid #d5e2dd', background: '#f8faf9', color: '#0f172a' }}
                >
                  {B2B_PLANS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div className="panel-2col-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#52616b', marginBottom: '0.28rem' }}>Estado de Suscripción</label>
                  <select
                    value={subForm.status}
                    onChange={(e) => setSubForm((prev) => ({ ...prev, status: e.target.value }))}
                    style={{ width: '100%', padding: '0.62rem', borderRadius: '8px', border: '1px solid #d5e2dd', background: '#f8faf9', color: '#0f172a' }}
                  >
                    {SUB_STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#52616b', marginBottom: '0.28rem' }}>Ciclo de Facturación</label>
                  <select
                    value={subForm.billingCycle}
                    onChange={(e) => setSubForm((prev) => ({ ...prev, billingCycle: e.target.value }))}
                    style={{ width: '100%', padding: '0.62rem', borderRadius: '8px', border: '1px solid #d5e2dd', background: '#f8faf9', color: '#0f172a' }}
                  >
                    <option value="monthly">Mensual</option>
                    <option value="annual">Anual (2 meses gratis)</option>
                  </select>
                </div>
              </div>

              <div className="panel-2col-grid">
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#52616b', marginBottom: '0.28rem' }}>Tarifa Mensual ($ USD)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={subForm.monthlyPriceUSD}
                    onChange={(e) => setSubForm((prev) => ({ ...prev, monthlyPriceUSD: e.target.value }))}
                    style={{ width: '100%', padding: '0.62rem', borderRadius: '8px', border: '1px solid #d5e2dd', background: '#f8faf9', color: '#0f172a' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#52616b', marginBottom: '0.28rem' }}>Extender Prueba (Días, opcional)</label>
                  <input
                    type="number"
                    min="0"
                    max="180"
                    placeholder="Ej. 30"
                    value={subForm.trialDaysExtend}
                    onChange={(e) => setSubForm((prev) => ({ ...prev, trialDaysExtend: e.target.value }))}
                    style={{ width: '100%', padding: '0.62rem', borderRadius: '8px', border: '1px solid #d5e2dd', background: '#f8faf9', color: '#0f172a' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#52616b', marginBottom: '0.28rem' }}>Notas Internas / Comprobante</label>
                <textarea
                  rows={2}
                  value={subForm.notes}
                  onChange={(e) => setSubForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Ej. Aprobado pago Zelle / Renovación trimestral..."
                  style={{ width: '100%', padding: '0.62rem', borderRadius: '8px', border: '1px solid #d5e2dd', background: '#f8faf9', color: '#0f172a', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.55rem', marginTop: '0.3rem' }}>
                <button
                  type="button"
                  onClick={() => setEditingCondo(null)}
                  style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #d5e2dd', background: 'transparent', color: '#334155', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingSub}
                  style={{ padding: '0.62rem 1.15rem', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontWeight: '900', cursor: 'pointer' }}
                >
                  {savingSub ? '⏳ Guardando...' : '✅ Guardar Suscripción B2B'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
