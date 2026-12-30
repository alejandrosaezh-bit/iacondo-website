import React, { useState, useEffect, useCallback, useMemo } from 'react';

const SMSGATE_APK_URL = 'https://github.com/capcom6/android-sms-gateway/releases/latest';

function formatCaracasDate(d) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleString('es-VE', {
      timeZone: 'America/Caracas',
      dateStyle: 'short',
      timeStyle: 'short',
    });
  } catch {
    return String(d);
  }
}

const STATUS_BADGE = {
  confirmed: { label: '✅ Confirmado', bg: '#dcfce7', color: '#166534' },
  delivered: { label: '📬 Entregado', bg: '#e0f2fe', color: '#0369a1' },
  sent: { label: '📤 Enviado', bg: '#ede9fe', color: '#5b21b6' },
  sending: { label: '⏳ Enviando', bg: '#fef9c3', color: '#854d0e' },
  queued: { label: '🕒 En cola', bg: '#fef3c7', color: '#92400e' },
  failed: { label: '❌ Fallido', bg: '#fee2e2', color: '#991b1b' },
  received: { label: '📥 Recibido', bg: '#d1fae5', color: '#065f46' },
};

const HEALTH_META = {
  online: { label: '🟢 Android en línea', bg: '#dcfce7', color: '#166534', border: '#86efac' },
  degraded: { label: '🟡 Fallo reciente', bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
  offline: { label: '🔴 Sin respuesta', bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
  unknown: { label: '⚪ Sin verificar aún', bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
};

export default function PanelSmsGatewayTab({ apiBase, authFetch, showToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [registeringWebhooks, setRegisteringWebhooks] = useState(false);
  const [testingSms, setTestingSms] = useState(false);
  const [testingAlert, setTestingAlert] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const [gateway, setGateway] = useState(null);
  const [summary, setSummary] = useState(null);
  const [duplicatePhoneGroups, setDuplicatePhoneGroups] = useState([]);
  const [condominiums, setCondominiums] = useState([]);
  const [logs, setLogs] = useState([]);

  // Formulario del Puente Central
  const [form, setForm] = useState({
    enabled: false,
    defaultForAllCondos: true,
    provider: 'smsgate',
    apiUrl: 'https://api.sms-gate.app/3rdparty/v1',
    username: '',
    password: '',
    token: '',
    simSlot: 1,
    gatewayPhoneNumber: '',
    autoConfirmOnSend: false,
    alertsEnabled: true,
    alertPhone: '',
    alertTimeoutMinutes: 15,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  // Prueba SMS
  const [testTargetMode, setTestTargetMode] = useState('phone'); // 'phone' | 'condo'
  const [testPhone, setTestPhone] = useState('');
  const [testCondoId, setTestCondoId] = useState('');
  const [testMessage, setTestMessage] = useState('');

  // Filtros de condominios y logs
  const [condoSearch, setCondoSearch] = useState('');
  const [onlyWithGatePhone, setOnlyWithGatePhone] = useState(false);
  const [logCondoFilter, setLogCondoFilter] = useState('all');

  // Edición inline de un condominio (teléfono y clave GSM)
  const [editingCondo, setEditingCondo] = useState(null);
  const [editCondoPhone, setEditCondoPhone] = useState('');
  const [editCondoPass, setEditCondoPass] = useState('');
  const [savingCondoId, setSavingCondoId] = useState(null);
  const [signalingCondoId, setSignalingCondoId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch(`${apiBase}/api/panel/sms-gateway`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        setGateway(data.gateway || null);
        setSummary(data.summary || null);
        setDuplicatePhoneGroups(data.duplicatePhoneGroups || []);
        setCondominiums(data.condominiums || []);
        setLogs(data.recentLogs || []);
        if (data.gateway) {
          setForm({
            enabled: Boolean(data.gateway.enabled),
            defaultForAllCondos: data.gateway.defaultForAllCondos !== false,
            provider: data.gateway.provider || 'smsgate',
            apiUrl: data.gateway.apiUrl || 'https://api.sms-gate.app/3rdparty/v1',
            username: data.gateway.username || '',
            password: '',
            token: '',
            simSlot: Number(data.gateway.simSlot) || 1,
            gatewayPhoneNumber: data.gateway.gatewayPhoneNumber || '',
            autoConfirmOnSend: Boolean(data.gateway.autoConfirmOnSend),
            alertsEnabled: data.gateway.alertsEnabled !== false,
            alertPhone: data.gateway.alertPhone || '',
            alertTimeoutMinutes: Number(data.gateway.alertTimeoutMinutes) || 15,
          });
        }
      } else {
        showToast?.(`⚠️ ${data?.message || 'Error cargando el Puente SMS Central'}`);
      }
    } catch (e) {
      showToast?.(`⚠️ Error de red cargando Puente SMS: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [apiBase, authFetch, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const loadFilteredLogs = useCallback(
    async (filterVal = logCondoFilter) => {
      setLoadingLogs(true);
      try {
        const qs = new URLSearchParams({ condominiumId: filterVal || 'all', limit: '80' }).toString();
        const res = await authFetch(`${apiBase}/api/panel/sms-gateway/logs?${qs}`);
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.ok) {
          setLogs(data.logs || []);
        }
      } catch {
        // noop
      } finally {
        setLoadingLogs(false);
      }
    },
    [apiBase, authFetch, logCondoFilter]
  );

  const handleSaveGateway = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        enabled: form.enabled,
        defaultForAllCondos: form.defaultForAllCondos,
        provider: form.provider,
        apiUrl: form.apiUrl.trim(),
        username: form.username.trim(),
        simSlot: Number(form.simSlot) || 1,
        gatewayPhoneNumber: form.gatewayPhoneNumber.trim(),
        autoConfirmOnSend: form.autoConfirmOnSend,
        alertsEnabled: form.alertsEnabled,
        alertPhone: form.alertPhone.trim(),
        alertTimeoutMinutes: Number(form.alertTimeoutMinutes) || 15,
      };
      if (form.password.trim()) payload.password = form.password.trim();
      if (form.token.trim()) payload.token = form.token.trim();

      const res = await authFetch(`${apiBase}/api/panel/sms-gateway`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        showToast?.(data.message || '✅ Puente SMS Central guardado.');
        await loadData();
      } else {
        showToast?.(`⚠️ ${data?.message || 'No se pudo guardar el Puente SMS Central.'}`);
      }
    } catch (err) {
      showToast?.(`⚠️ Error guardando: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleRegisterWebhooks = async () => {
    setRegisteringWebhooks(true);
    try {
      const res = await authFetch(`${apiBase}/api/panel/sms-gateway/register-webhooks`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      showToast?.(data?.message || (res.ok ? '✅ Webhooks centrales registrados.' : '❌ Error registrando webhooks.'));
      if (res.ok) await loadData();
    } catch (err) {
      showToast?.(`⚠️ Error registrando webhooks: ${err.message}`);
    } finally {
      setRegisteringWebhooks(false);
    }
  };

  const handleTestSms = async (e) => {
    e.preventDefault();
    setTestingSms(true);
    try {
      const payload =
        testTargetMode === 'condo'
          ? {
              condominiumId: testCondoId,
              commandType: testMessage.trim() ? 'test' : 'check_signal',
              message: testMessage.trim(),
            }
          : {
              testPhone: testPhone.trim(),
              message: testMessage.trim(),
            };

      const res = await authFetch(`${apiBase}/api/panel/sms-gateway/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      showToast?.(data?.message || (res.ok ? '✅ SMS de prueba enviado.' : '❌ Falló el SMS de prueba.'));
      if (res.ok) {
        await loadFilteredLogs(logCondoFilter);
      }
    } catch (err) {
      showToast?.(`⚠️ Error en prueba SMS: ${err.message}`);
    } finally {
      setTestingSms(false);
    }
  };

  const handleTestAlert = async () => {
    setTestingAlert(true);
    try {
      const res = await authFetch(`${apiBase}/api/panel/sms-gateway/test-alert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertPhone: form.alertPhone.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      showToast?.(data?.message || (res.ok ? '✅ Alerta WhatsApp enviada.' : '❌ No se pudo enviar alerta.'));
    } catch (err) {
      showToast?.(`⚠️ Error probando alerta: ${err.message}`);
    } finally {
      setTestingAlert(false);
    }
  };

  const handleToggleCondoBridge = async (condo) => {
    setSavingCondoId(condo._id);
    try {
      const res = await authFetch(`${apiBase}/api/panel/sms-gateway/condominiums/${condo._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ centralDisabled: !condo.centralDisabled }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        showToast?.(
          !condo.centralDisabled
            ? `⏸️ Puente SMS pausado para ${condo.name}.`
            : `▶️ Puente SMS activado para ${condo.name}.`
        );
        await loadData();
      } else {
        showToast?.(`⚠️ ${data?.message || 'Error actualizando condominio'}`);
      }
    } catch (err) {
      showToast?.(`⚠️ ${err.message}`);
    } finally {
      setSavingCondoId(null);
    }
  };

  const handleSaveCondoEdit = async (e) => {
    e.preventDefault();
    if (!editingCondo) return;
    setSavingCondoId(editingCondo._id);
    try {
      const res = await authFetch(`${apiBase}/api/panel/sms-gateway/condominiums/${editingCondo._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gatePhoneNumber: editCondoPhone.trim(),
          initialPassword: editCondoPass.trim() || '1234',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        showToast?.(data.message || '✅ Condominio actualizado.');
        setEditingCondo(null);
        await loadData();
      } else {
        showToast?.(`⚠️ ${data?.message || 'Error guardando datos del portón'}`);
      }
    } catch (err) {
      showToast?.(`⚠️ ${err.message}`);
    } finally {
      setSavingCondoId(null);
    }
  };

  const handleSignalCondo = async (condo) => {
    setSignalingCondoId(condo._id);
    try {
      const res = await authFetch(`${apiBase}/api/panel/sms-gateway/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ condominiumId: condo._id, commandType: 'check_signal' }),
      });
      const data = await res.json().catch(() => ({}));
      showToast?.(data?.message || (res.ok ? '✅ Consulta de señal enviada.' : '❌ Error enviando señal.'));
      if (res.ok) await loadFilteredLogs(logCondoFilter);
    } catch (err) {
      showToast?.(`⚠️ ${err.message}`);
    } finally {
      setSignalingCondoId(null);
    }
  };

  const filteredCondos = useMemo(() => {
    const q = condoSearch.trim().toLowerCase();
    return condominiums.filter((c) => {
      if (onlyWithGatePhone && !c.gatePhoneNumber) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.gatePhoneNumber || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q)
      );
    });
  }, [condominiums, condoSearch, onlyWithGatePhone]);

  const healthMeta = HEALTH_META[gateway?.healthStatus || 'unknown'] || HEALTH_META.unknown;

  const cardStyle = {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    color: '#0f172a',
    fontSize: '0.9rem',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '5px',
  };

  if (loading && !gateway) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#475569' }}>
        📡 Cargando Puente SMS Central Multi-Condominio...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* BARRA DE ACCIONES Y ESTADO GLOBAL */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
        }}
      >
        <div
          style={{
            ...cardStyle,
            borderColor: healthMeta.border,
            background: healthMeta.bg,
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: healthMeta.color, textTransform: 'uppercase' }}>
            Estado del Android Central
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: healthMeta.color, marginTop: '4px' }}>
            {healthMeta.label}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#334155', marginTop: '6px' }}>
            Ranura activa: <strong>SIM {gateway?.simSlot || 1}</strong>
            {gateway?.gatewayPhoneNumber ? ` · ${gateway.gatewayPhoneNumber}` : ''}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#475569', marginTop: '2px' }}>
            Último ping: {formatCaracasDate(gateway?.lastPingAt)}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Condominios Conectados
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
            {summary?.activeOnCentral ?? 0}{' '}
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>
              / {summary?.withGatePhone ?? 0} con portón GSM
            </span>
          </div>
          <div style={{ fontSize: '0.76rem', color: '#475569', marginTop: '4px' }}>
            Total registrados: {summary?.totalCondominiums ?? 0} · Pausados: {summary?.pausedCondominiums ?? 0}
          </div>
        </div>

        <div
          style={{
            ...cardStyle,
            borderColor: (summary?.duplicatePhoneCount || 0) > 0 ? '#fca5a5' : '#86efac',
            background: (summary?.duplicatePhoneCount || 0) > 0 ? '#fef2f2' : '#f0fdf4',
          }}
        >
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: (summary?.duplicatePhoneCount || 0) > 0 ? '#991b1b' : '#166534',
              textTransform: 'uppercase',
            }}
          >
            Aislamiento Multi-Condominio
          </div>
          <div
            style={{
              fontSize: '1.05rem',
              fontWeight: 800,
              color: (summary?.duplicatePhoneCount || 0) > 0 ? '#991b1b' : '#166534',
              marginTop: '4px',
            }}
          >
            {(summary?.duplicatePhoneCount || 0) > 0
              ? `⚠️ ${summary.duplicatePhoneCount} teléfono(s) repetido(s)`
              : '🛡️ 0 colisiones de portón'}
          </div>
          <div style={{ fontSize: '0.76rem', color: '#334155', marginTop: '4px' }}>
            Cada respuesta se enruta por los 10 dígitos del SIM de cada portón.
          </div>
        </div>

        <div
          style={{
            ...cardStyle,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Guía y Sincronización
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setShowSetupGuide(true)}
              style={{
                flex: 1,
                padding: '9px 12px',
                borderRadius: '10px',
                border: '1px solid #0284c7',
                background: '#e0f2fe',
                color: '#0369a1',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              ℹ️ Cómo instalar
            </button>
            <button
              type="button"
              onClick={() => loadData()}
              style={{
                padding: '9px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#0f172a',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              🔄 Actualizar
            </button>
          </div>
          <div style={{ fontSize: '0.74rem', color: gateway?.webhooksRegisteredAt ? '#166534' : '#b45309', fontWeight: 600 }}>
            {gateway?.webhooksRegisteredAt
              ? `✅ Webhooks centrales activos (${formatCaracasDate(gateway.webhooksRegisteredAt)})`
              : '⚠️ Pulsa "Conectar Webhooks Centrales" para migrar a modo multi-condominio'}
          </div>
        </div>
      </div>

      {/* ALERTA DE TELÉFONOS DUPLICADOS SI EXISTEN */}
      {duplicatePhoneGroups.length > 0 && (
        <div
          style={{
            padding: '14px 16px',
            borderRadius: '12px',
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            color: '#991b1b',
            fontSize: '0.88rem',
          }}
        >
          <strong>⚠️ Conflicto detectado en teléfonos de portón:</strong> Dos o más condominios comparten exactamente el mismo número SIM. Cada portón GSM debe tener su propio número para enrutar respuestas sin ambigüedad:
          <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
            {duplicatePhoneGroups.map((g) => (
              <li key={g.phoneTail}>
                Terminado en <strong>...{g.phoneTail}</strong>: {g.condominiums.join(' · ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CONFIGURACIÓN CENTRAL + PRUEBA RÁPIDA */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '18px',
          alignItems: 'start',
        }}
      >
        {/* CARD PRINCIPAL: CREDENCIALES DEL PUENTE CENTRAL */}
        <form onSubmit={handleSaveGateway} style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '10px', flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.08rem', color: '#0f172a' }}>
                📡 Teléfono Android Central (SMSGate / eSIM)
              </h3>
              <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                Un solo celular Android corporativo envía los comandos SMS y lee las respuestas de todos los condominios.
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              padding: '12px',
              borderRadius: '12px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              marginBottom: '14px',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
                style={{ width: '18px', height: '18px', accentColor: '#10b981' }}
              />
              Activar Puente SMS Central para IA Condo
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.84rem', color: '#334155' }}>
              <input
                type="checkbox"
                checked={form.defaultForAllCondos}
                onChange={(e) => setForm((f) => ({ ...f, defaultForAllCondos: e.target.checked }))}
                style={{ width: '16px', height: '16px', accentColor: '#10b981' }}
              />
              Habilitar automáticamente para todo condominio que configure su Teléfono de Portón
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Proveedor</label>
              <select
                value={form.provider}
                onChange={(e) => setForm((f) => ({ ...f, provider: e.target.value }))}
                style={inputStyle}
              >
                <option value="smsgate">SMSGate (Android — Recomendado)</option>
                <option value="traccar">Traccar SMS Gateway</option>
                <option value="custom_http">HTTP Personalizado</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Ranura SIM / eSIM del Android</label>
              <select
                value={form.simSlot}
                onChange={(e) => setForm((f) => ({ ...f, simSlot: Number(e.target.value) || 1 }))}
                style={inputStyle}
              >
                <option value={1}>SIM 1 (Principal)</option>
                <option value={2}>SIM 2 (eSIM / Secundaria)</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <label style={labelStyle}>URL del Servidor SMSGate</label>
            <input
              type="text"
              value={form.apiUrl}
              onChange={(e) => setForm((f) => ({ ...f, apiUrl: e.target.value }))}
              placeholder="https://api.sms-gate.app/3rdparty/v1"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              style={inputStyle}
            />
          </div>

          {form.provider === 'smsgate' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '12px' }}>
              <div>
                <label style={labelStyle}>Usuario SMSGate (Username)</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  placeholder="Ej. M9TB5D"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>
                  Contraseña SMSGate {gateway?.hasPassword ? '(guardada)' : ''}
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder={gateway?.hasPassword ? '•••••••• (dejar vacío para mantener)' : 'Contraseña de Cloud Server'}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    style={{ ...inputStyle, paddingRight: '42px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1rem',
                    }}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ marginTop: '12px' }}>
              <label style={labelStyle}>Token de Autorización {gateway?.hasToken ? '(guardado)' : ''}</label>
              <input
                type="password"
                value={form.token}
                onChange={(e) => setForm((f) => ({ ...f, token: e.target.value }))}
                placeholder={gateway?.hasToken ? '•••••••• (dejar vacío para mantener)' : 'Token del servidor'}
                style={inputStyle}
              />
            </div>
          )}

          <div style={{ marginTop: '12px' }}>
            <label style={labelStyle}>📱 Número de la eSIM / SIM Central (visible para las Juntas)</label>
            <input
              type="text"
              value={form.gatewayPhoneNumber}
              onChange={(e) => setForm((f) => ({ ...f, gatewayPhoneNumber: e.target.value }))}
              placeholder="Ej. +584121234567"
              style={inputStyle}
            />
            <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '4px' }}>
              Cada condominio verá este número en su pantalla de Portón para saber qué línea debe tener permiso de administrador en su equipo GSM.
            </div>
          </div>

          {/* ALERTAS WHATSAPP */}
          <div
            style={{
              marginTop: '16px',
              padding: '14px',
              borderRadius: '12px',
              background: '#fffbeb',
              border: '1px solid #fde68a',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 700, color: '#92400e' }}>
                <input
                  type="checkbox"
                  checked={form.alertsEnabled}
                  onChange={(e) => setForm((f) => ({ ...f, alertsEnabled: e.target.checked }))}
                  style={{ width: '16px', height: '16px', accentColor: '#d97706' }}
                />
                🔔 Alertar por WhatsApp si el Android se apaga o falla
              </label>
              <button
                type="button"
                disabled={testingAlert}
                onClick={handleTestAlert}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
                  border: '1px solid #d97706',
                  background: '#ffffff',
                  color: '#92400e',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                {testingAlert ? 'Enviando...' : '📲 Probar Alerta'}
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px', marginTop: '10px' }}>
              <div>
                <label style={{ ...labelStyle, color: '#92400e' }}>WhatsApp de Alerta Central (CEO / Soporte)</label>
                <input
                  type="text"
                  value={form.alertPhone}
                  onChange={(e) => setForm((f) => ({ ...f, alertPhone: e.target.value }))}
                  placeholder="+58414..."
                  style={{ ...inputStyle, background: '#ffffff' }}
                />
              </div>
              <div>
                <label style={{ ...labelStyle, color: '#92400e' }}>Avisar tras (min)</label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={form.alertTimeoutMinutes}
                  onChange={(e) => setForm((f) => ({ ...f, alertTimeoutMinutes: Number(e.target.value) || 15 }))}
                  style={{ ...inputStyle, background: '#ffffff' }}
                />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.82rem', color: '#475569' }}>
              <input
                type="checkbox"
                checked={form.autoConfirmOnSend}
                onChange={(e) => setForm((f) => ({ ...f, autoConfirmOnSend: e.target.checked }))}
              />
              Marcar accesos como confirmados apenas se envíe el SMS (sin esperar respuesta del portón)
            </label>
          </div>

          {gateway?.lastError && (
            <div style={{ marginTop: '10px', padding: '10px', borderRadius: '10px', background: '#fef2f2', color: '#991b1b', fontSize: '0.8rem' }}>
              ⚠️ Último error reportado: {gateway.lastError}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '16px' }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                flex: 1,
                minWidth: '180px',
                padding: '11px 16px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              {saving ? 'Guardando...' : '💾 Guardar Puente Central'}
            </button>
            <button
              type="button"
              disabled={registeringWebhooks}
              onClick={handleRegisterWebhooks}
              style={{
                flex: 1,
                minWidth: '210px',
                padding: '11px 16px',
                borderRadius: '10px',
                border: '1px solid #0284c7',
                background: '#0ea5e9',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              {registeringWebhooks ? 'Conectando...' : '🔗 Conectar Webhooks Centrales (1 clic)'}
            </button>
          </div>

          {gateway?.webhookUrl && (
            <div style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#475569' }}>
                  URL Webhook Global Multi-Condominio:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(gateway.webhookUrl);
                    showToast?.('📋 URL del Webhook Central copiada.');
                  }}
                  style={{
                    border: 'none',
                    background: '#e2e8f0',
                    color: '#0f172a',
                    borderRadius: '6px',
                    padding: '3px 8px',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  📋 Copiar
                </button>
              </div>
              <code style={{ fontSize: '0.73rem', color: '#0369a1', wordBreak: 'break-all' }}>
                {gateway.webhookUrl}
              </code>
            </div>
          )}
        </form>

        {/* CARD SECUNDARIA: PRUEBA DE ENVÍO Y GARANTÍA MULTI-CONDOMINIO */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form onSubmit={handleTestSms} style={cardStyle}>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.04rem', color: '#0f172a' }}>
              🧪 Probar Envío desde el Puente Central
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: '0.82rem', color: '#64748b' }}>
              Envía un SMS de prueba a cualquier número o consulta la señal GSM de un condominio específico.
            </p>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <button
                type="button"
                onClick={() => setTestTargetMode('phone')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '9px',
                  border: testTargetMode === 'phone' ? '2px solid #10b981' : '1px solid #cbd5e1',
                  background: testTargetMode === 'phone' ? '#ecfdf5' : '#f8fafc',
                  color: '#0f172a',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                📱 A un teléfono
              </button>
              <button
                type="button"
                onClick={() => setTestTargetMode('condo')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '9px',
                  border: testTargetMode === 'condo' ? '2px solid #10b981' : '1px solid #cbd5e1',
                  background: testTargetMode === 'condo' ? '#ecfdf5' : '#f8fafc',
                  color: '#0f172a',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                🏢 A un condominio
              </button>
            </div>

            {testTargetMode === 'phone' ? (
              <div style={{ marginBottom: '10px' }}>
                <label style={labelStyle}>Teléfono Destino</label>
                <input
                  type="text"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="+58414..."
                  style={inputStyle}
                />
              </div>
            ) : (
              <div style={{ marginBottom: '10px' }}>
                <label style={labelStyle}>Condominio (usará su teléfono y clave GSM)</label>
                <select
                  value={testCondoId}
                  onChange={(e) => setTestCondoId(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">-- Selecciona un condominio con portón --</option>
                  {condominiums
                    .filter((c) => Boolean(c.gatePhoneNumber))
                    .map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.gatePhoneNumber})
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>
                Mensaje / Comando {testTargetMode === 'condo' ? '(vacío = consulta señal {clave}EE)' : '(opcional)'}
              </label>
              <input
                type="text"
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                placeholder={
                  testTargetMode === 'condo'
                    ? 'Dejar vacío para enviar consulta de señal (EE)'
                    : 'Prueba de Puente SMS Central IA Condo'
                }
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={testingSms}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: 'none',
                background: '#0f172a',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              {testingSms ? 'Enviando SMS...' : '📤 Enviar Prueba Ahora'}
            </button>
          </form>

          {/* EXPLICACIÓN VISUAL DE AISLAMIENTO */}
          <div style={{ ...cardStyle, background: '#f8fafc' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: '0.95rem', color: '#0f172a' }}>
              🛡️ ¿Cómo evita IA Condo mezclar condominios?
            </h4>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: '#334155', lineHeight: 1.55 }}>
              <li>
                <strong>Al enviar:</strong> cada condominio conserva su propio <em>Teléfono SIM del Portón</em> y su propia <em>Clave GSM</em>. IA Condo arma el comando con esos datos exactos y guarda el <code>providerMessageId</code> vinculado a ese condominio.
              </li>
              <li>
                <strong>Al recibir confirmaciones de entrega:</strong> <code>sms:sent / delivered / failed</code> se emparejan 1-a-1 por <code>providerMessageId</code>, actualizando únicamente ese registro.
              </li>
              <li>
                <strong>Al responder el portón:</strong> <code>sms:received</code> identifica el remitente (últimos 10 dígitos del SIM del portón) y enruta la respuesta exclusivamente al condominio dueño de ese portón.
              </li>
              <li>
                <strong>SMS de operadora (Digitel/Movistar):</strong> quedan etiquetados como <em>Sin asignar / Operadora</em> solo aquí en PANEL y jamás aparecen en ningún condominio.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* TABLA DE CONDOMINIOS CONECTADOS */}
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '14px',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.06rem', color: '#0f172a' }}>
              🏢 Condominios y Portones GSM ({filteredCondos.length})
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
              Supervisa el teléfono SIM, clave GSM y estado de cada condominio sin entrar a su cuenta.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: '#334155', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={onlyWithGatePhone}
                onChange={(e) => setOnlyWithGatePhone(e.target.checked)}
              />
              Solo con portón configurado
            </label>
            <input
              type="text"
              value={condoSearch}
              onChange={(e) => setCondoSearch(e.target.value)}
              placeholder="Buscar condominio o teléfono..."
              style={{ ...inputStyle, width: '230px' }}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                <th style={{ padding: '10px 8px' }}>Condominio</th>
                <th style={{ padding: '10px 8px' }}>Teléfono Portón (SIM)</th>
                <th style={{ padding: '10px 8px' }}>Clave GSM</th>
                <th style={{ padding: '10px 8px' }}>Estado Puente</th>
                <th style={{ padding: '10px 8px' }}>Tráfico / Última Señal</th>
                <th style={{ padding: '10px 8px', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredCondos.map((c) => (
                <tr key={c._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 700, color: '#0f172a' }}>
                    {c.name}
                    {c.city && (
                      <div style={{ fontSize: '0.74rem', fontWeight: 500, color: '#64748b' }}>
                        {c.city}{c.state ? `, ${c.state}` : ''}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    {c.gatePhoneNumber ? (
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0f172a' }}>
                        {c.gatePhoneNumber}
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Sin configurar</span>
                    )}
                    {c.phoneCollisions?.length > 0 && (
                      <div
                        style={{
                          marginTop: '4px',
                          display: 'inline-block',
                          padding: '2px 7px',
                          borderRadius: '6px',
                          background: '#fee2e2',
                          color: '#991b1b',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                        }}
                      >
                        ⚠️ Duplicado con: {c.phoneCollisions.join(', ')}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: '8px',
                        background: c.hasCustomPassword ? '#ecfdf5' : '#f1f5f9',
                        color: c.hasCustomPassword ? '#065f46' : '#475569',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                      }}
                    >
                      {c.hasCustomPassword ? `🔐 ${c.initialPassword}` : `🔑 ${c.initialPassword} (defecto)`}
                    </span>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    {c.centralDisabled ? (
                      <span style={{ padding: '3px 8px', borderRadius: '999px', background: '#fef3c7', color: '#92400e', fontSize: '0.75rem', fontWeight: 700 }}>
                        ⏸️ Pausado
                      </span>
                    ) : c.autoSmsReady ? (
                      <span style={{ padding: '3px 8px', borderRadius: '999px', background: '#dcfce7', color: '#166534', fontSize: '0.75rem', fontWeight: 700 }}>
                        🟢 Activo en Central
                      </span>
                    ) : (
                      <span style={{ padding: '3px 8px', borderRadius: '999px', background: '#f1f5f9', color: '#64748b', fontSize: '0.75rem', fontWeight: 700 }}>
                        ⚪ {c.gatePhoneNumber ? 'Puente inactivo' : 'Falta teléfono'}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '10px 8px', fontSize: '0.78rem', color: '#334155' }}>
                    <div>
                      📤 {c.stats?.outbound || 0} · 📥 {c.stats?.inbound || 0} · ✅ {c.stats?.confirmed || 0}
                      {(c.stats?.failed || 0) > 0 && (
                        <span style={{ color: '#dc2626', fontWeight: 700 }}> · ❌ {c.stats.failed}</span>
                      )}
                    </div>
                    {c.lastSignalText && (
                      <div style={{ color: '#0369a1', fontSize: '0.74rem', marginTop: '2px' }}>
                        📶 {c.lastSignalText}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCondo(c);
                          setEditCondoPhone(c.gatePhoneNumber || '');
                          setEditCondoPass(c.initialPassword || '1234');
                        }}
                        style={{
                          padding: '5px 9px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#0f172a',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        ✏️ Editar
                      </button>
                      {c.gatePhoneNumber && !c.centralDisabled && gateway?.ready && (
                        <button
                          type="button"
                          disabled={signalingCondoId === c._id}
                          onClick={() => handleSignalCondo(c)}
                          style={{
                            padding: '5px 9px',
                            borderRadius: '8px',
                            border: '1px solid #0284c7',
                            background: '#e0f2fe',
                            color: '#0369a1',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {signalingCondoId === c._id ? '...' : '📶 Señal'}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={savingCondoId === c._id}
                        onClick={() => handleToggleCondoBridge(c)}
                        style={{
                          padding: '5px 9px',
                          borderRadius: '8px',
                          border: 'none',
                          background: c.centralDisabled ? '#10b981' : '#f59e0b',
                          color: '#ffffff',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {c.centralDisabled ? '▶️ Activar' : '⏸️ Pausar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCondos.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                    No se encontraron condominios con ese filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VISOR GLOBAL DE REGISTRO SMS */}
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '14px',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.06rem', color: '#0f172a' }}>
              📜 Registro Global de Mensajes SMS ({logs.length})
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
              Cada comando enviado y cada respuesta recibida del portón etiquetada con su condominio correspondiente.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={logCondoFilter}
              onChange={(e) => {
                const val = e.target.value;
                setLogCondoFilter(val);
                loadFilteredLogs(val);
              }}
              style={{ ...inputStyle, width: '250px' }}
            >
              <option value="all">🌐 Todos los condominios</option>
              <option value="unmatched">📡 Sin asignar / Operadora (Digitel, etc.)</option>
              {condominiums
                .filter((c) => Boolean(c.gatePhoneNumber) || (c.stats?.outbound || 0) > 0 || (c.stats?.inbound || 0) > 0)
                .map((c) => (
                  <option key={c._id} value={c._id}>
                    🏢 {c.name}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={loadingLogs}
              onClick={() => loadFilteredLogs(logCondoFilter)}
              style={{
                padding: '9px 12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#0f172a',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              {loadingLogs ? 'Cargando...' : '🔄 Refrescar'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '460px', overflowY: 'auto' }}>
          {logs.map((log) => {
            const st = STATUS_BADGE[log.status] || { label: log.status, bg: '#f1f5f9', color: '#334155' };
            const isInbound = log.direction === 'inbound';
            const isUnmatched = !log.condominiumId;
            return (
              <div
                key={log._id}
                style={{
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  background: isInbound ? '#f0fdf4' : '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '999px',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        background: isUnmatched ? '#fef3c7' : '#e0f2fe',
                        color: isUnmatched ? '#92400e' : '#0369a1',
                      }}
                    >
                      {isUnmatched ? '📡 Sin asignar / Operadora' : `🏢 ${log.condominiumName}`}
                    </span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>
                      {isInbound ? '📥 Respuesta recibida' : '📤 Comando enviado'}
                    </span>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#475569' }}>
                      {log.phoneNumber}
                    </span>
                    {log.slotNumber != null && (
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#6366f1' }}>
                        Slot #{String(log.slotNumber).padStart(3, '0')}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '999px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        background: st.bg,
                        color: st.color,
                      }}
                    >
                      {st.label}
                    </span>
                    <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                      {formatCaracasDate(log.createdAt)}
                    </span>
                  </div>
                </div>

                <div style={{ fontFamily: 'monospace', fontSize: '0.84rem', color: '#0f172a', wordBreak: 'break-word' }}>
                  {log.message}
                </div>

                {log.replyMessage && (
                  <div style={{ fontSize: '0.8rem', color: '#065f46', background: '#dcfce7', padding: '6px 9px', borderRadius: '8px' }}>
                    💬 <strong>Respuesta del portón:</strong> {log.replyMessage}
                  </div>
                )}

                {log.lastError && (
                  <div style={{ fontSize: '0.78rem', color: '#991b1b', background: '#fee2e2', padding: '5px 9px', borderRadius: '8px' }}>
                    ⚠️ {log.lastError}
                  </div>
                )}
              </div>
            );
          })}
          {logs.length === 0 && (
            <div style={{ padding: '28px', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
              Aún no hay mensajes SMS registrados para este filtro.
            </div>
          )}
        </div>
      </div>

      {/* MODAL: EDITAR TELÉFONO Y CLAVE GSM DE UN CONDOMINIO */}
      {editingCondo && (
        <div
          onClick={() => setEditingCondo(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <form
            onSubmit={handleSaveCondoEdit}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '440px',
              background: '#ffffff',
              borderRadius: '16px',
              padding: '22px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
            }}
          >
            <h3 style={{ margin: '0 0 6px', fontSize: '1.08rem', color: '#0f172a' }}>
              ✏️ Portón GSM — {editingCondo.name}
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: '0.82rem', color: '#64748b' }}>
              Define el número SIM exclusivo de este portón y su clave de comandos GSM.
            </p>
            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Teléfono SIM del Portón</label>
              <input
                type="text"
                value={editCondoPhone}
                onChange={(e) => setEditCondoPhone(e.target.value)}
                placeholder="Ej. +584121234567"
                style={inputStyle}
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Clave del Portón GSM (por defecto 1234)</label>
              <input
                type="text"
                value={editCondoPass}
                onChange={(e) => setEditCondoPass(e.target.value)}
                placeholder="1234"
                style={inputStyle}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setEditingCondo(null)}
                style={{
                  padding: '9px 14px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#334155',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingCondoId === editingCondo._id}
                style={{
                  padding: '9px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#10b981',
                  color: '#ffffff',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {savingCondoId === editingCondo._id ? 'Guardando...' : '💾 Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL POPUP: GUÍA DE INSTALACIÓN DEL TELÉFONO ANDROID DEDICADO */}
      {showSetupGuide && (
        <div
          onClick={() => setShowSetupGuide(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '640px',
              maxHeight: '88vh',
              overflowY: 'auto',
              background: '#ffffff',
              borderRadius: '18px',
              padding: '24px',
              color: '#0f172a',
              boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a' }}>
                📱 Guía de Instalación — Puente SMS Central (Android)
              </h3>
              <button
                type="button"
                onClick={() => setShowSetupGuide(false)}
                style={{
                  border: 'none',
                  background: '#f1f5f9',
                  color: '#0f172a',
                  borderRadius: '8px',
                  padding: '6px 10px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <p style={{ margin: '0 0 14px', fontSize: '0.86rem', color: '#475569' }}>
              Usa un celular Android dedicado (conectado a cargador y Wi-Fi o datos móviles) con una línea SIM o eSIM con plan de SMS. Un solo teléfono atiende a <strong>todos los condominios de IA Condo</strong>.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.86rem', color: '#1e293b' }}>
              <div style={{ padding: '12px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <strong>1️⃣ Instala la app oficial SMSGate (APK gratuito)</strong>
                <div style={{ marginTop: '4px', color: '#475569' }}>
                  Descarga el archivo <code>.apk</code> oficial desde GitHub e instálalo en el Android dedicado:
                  <div style={{ marginTop: '6px' }}>
                    <a
                      href={SMSGATE_APK_URL}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: '#0284c7', fontWeight: 700, textDecoration: 'underline' }}
                    >
                      ⬇️ Descargar APK oficial de SMSGate (capcom6/android-sms-gateway)
                    </a>
                  </div>
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <strong>2️⃣ Concede permisos de SMS y Batería (Importante en Samsung / Android 13+)</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0, color: '#475569', lineHeight: 1.5 }}>
                  <li>Abre <strong>Ajustes → Aplicaciones → SMSGate → ⋮ (arriba derecha) → Permitir ajustes restringidos</strong>.</li>
                  <li>En <strong>Permisos → SMS → Permitir</strong> (y Teléfono → Permitir).</li>
                  <li>En <strong>Batería → Sin restricciones</strong> para que Android nunca cierre la app en segundo plano.</li>
                </ul>
              </div>

              <div style={{ padding: '12px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <strong>3️⃣ Activa Cloud Server y copia las credenciales en PANEL</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0, color: '#475569', lineHeight: 1.5 }}>
                  <li>Abre SMSGate, activa el switch <strong>Cloud Server</strong> y pulsa <strong>Online</strong>.</li>
                  <li>Copia <strong>Username</strong> y <strong>Password</strong> aquí en PANEL.</li>
                  <li>Si usas <strong>eSIM</strong> (como en Samsung A35), verifica si corresponde a <strong>SIM 2</strong> y selecciónala en <em>Ranura SIM</em>.</li>
                  <li>Escribe el número de esa eSIM/SIM en <strong>Teléfono de la eSIM Central</strong> y guarda.</li>
                </ul>
              </div>

              <div style={{ padding: '12px', borderRadius: '12px', background: '#ecfdf5', border: '1px solid #86efac' }}>
                <strong>4️⃣ Conecta Webhooks Centrales en 1 clic</strong>
                <div style={{ marginTop: '4px', color: '#065f46' }}>
                  Pulsa <strong>🔗 Conectar Webhooks Centrales (1 clic)</strong>. IA Condo registrará los 5 eventos globales (<code>sms:received</code>, <code>sms:sent</code>, <code>sms:delivered</code>, <code>sms:failed</code>, <code>system:ping</code>) y reemplazará automáticamente cualquier webhook antiguo de un solo condominio.
                </div>
              </div>
            </div>

            <div style={{ marginTop: '16px', textAlign: 'right' }}>
              <button
                type="button"
                onClick={() => setShowSetupGuide(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#0f172a',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
