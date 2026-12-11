import React, { useMemo, useState } from 'react';
import './AgentStudioWorkspace.css';

const AVATAR_EMOJI_OPTIONS = ['🤖', '👩‍💼', '✨', '🏢', '🛡️', '💬', '🎧', '🌟'];

const DEFAULT_NEVER_DO_RULES = {
  agent_comercial_sofia: [
    'Nunca usar los nombres heredados "Condopro" ni "ProFix"; referirse siempre a IA Condo.',
    'No inventar precios ni planes fuera del tarifario oficial (Básico gratis para siempre; IA $19/$39/$79).',
    'No pedir varios datos personales en un mismo mensaje (siempre dato a dato con tacto).'
  ],
  agent_condominios_base: [
    'Nunca usar los nombres heredados "Condopro" ni "ProFix" en mensajes a vecinos ni garitas.',
    'Nunca emitir un pase QR o delivery sin confirmar primero el inmueble y datos requeridos.',
    'Nunca divulgar teléfonos personales de visitantes, propietarios ni saldos a terceros no autorizados.'
  ],
  agent_servicio_amanda: [
    'Nunca usar los nombres heredados "Condopro" ni "ProFix".',
    'No inventar configuraciones técnicas que no existan en la plataforma IA Condo.',
    'No cerrar un caso crítico de conciliación o acceso sin confirmar que quedó resuelto.'
  ],
  agent_implementacion: [
    'Nunca usar los nombres heredados "Condopro" ni "ProFix".',
    'No activar cobranzas reales con datos de prueba DEMO.',
    'No solicitar claves bancarias privadas a las Juntas de Condominio.'
  ]
};

const DEFAULT_WELCOME_MESSAGES = {
  agent_comercial_sofia:
    '¡Hola! Qué gusto saludarte 😊 Soy Sofía, de IA Condo. ¿Cómo te llamas? Cuéntame si eres parte de la Junta o vecino para ayudarte.',
  agent_condominios_base:
    '¡Hola! Soy el asistente IA de tu condominio en IA Condo 😊 Puedo ayudarte con pases QR, deliverys, estado de cuenta o reportes.',
  agent_servicio_amanda:
    '¡Hola! Soy Amanda, de Servicio al Cliente de IA Condo 🎧 ¿De qué condominio nos escribes y en qué te puedo colaborar hoy?',
  agent_implementacion:
    '¡Hola! Qué alegría darte la bienvenida a IA Condo 🚀 Te acompañaré paso a paso para dejar tu condominio configurado en minutos.'
};

export function getDefaultStudioConfig(agentId = 'agent_comercial_sofia', agentShortName = '') {
  return {
    tone: 'cercano',
    avatarEmoji:
      agentId === 'agent_comercial_sofia'
        ? '👩‍💼'
        : agentId === 'agent_condominios_base'
        ? '🏢'
        : agentId === 'agent_servicio_amanda'
        ? '🎧'
        : agentId === 'agent_implementacion'
        ? '✨'
        : '🤖',
    welcomeMessage:
      DEFAULT_WELCOME_MESSAGES[agentId] ||
      `¡Hola! Soy ${agentShortName || 'tu asistente IA'} de IA Condo 😊 ¿En qué puedo ayudarte hoy?`,
    neverDoRules: DEFAULT_NEVER_DO_RULES[agentId] || [
      'Nunca usar los nombres heredados "Condopro" ni "ProFix"; usar siempre IA Condo.',
      'No inventar información que no esté en las instrucciones o conocimiento configurado.'
    ],
    handoffRules: {
      complaint: true,
      urgency: true,
      asksHuman: true,
      unknownAnswer: true,
      extraRule: ''
    },
    businessInfo: {
      businessName: 'IA Condo — SOLUCIONES DIGITALES CREAPPTIVAS C.A.',
      contactPhone: '+58 422-2537239',
      address: 'Caracas, Venezuela · RIF: J508901061',
      website: 'https://iacondo.com'
    }
  };
}

function NavIcon({ name }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: { flexShrink: 0 }
  };
  switch (name) {
    case 'overview':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'behavior':
      return (
        <svg {...common}>
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="1" y1="14" x2="7" y2="14" />
          <line x1="9" y1="8" x2="15" y2="8" />
          <line x1="17" y1="16" x2="23" y2="16" />
        </svg>
      );
    case 'knowledge':
      return (
        <svg {...common}>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case 'integrations':
      return (
        <svg {...common}>
          <path d="M12 2v4" />
          <path d="M12 18v4" />
          <path d="M4.93 4.93l2.83 2.83" />
          <path d="M16.24 16.24l2.83 2.83" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
    case 'channels':
      return (
        <svg {...common}>
          <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
          <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
          <circle cx="12" cy="12" r="2" />
          <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
          <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
        </svg>
      );
    case 'simulator':
      return (
        <svg {...common}>
          <path d="M10 2v7.31" />
          <path d="M14 9.3V1.99" />
          <path d="M8.5 2h7" />
          <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
  }
}

export default function AgentStudioWorkspace({
  catalogAiAgents,
  selectedAiAgentId,
  agentForm,
  setAgentForm,
  playbookForm,
  setPlaybookForm,
  playbookDirtyRef,
  savingAiAgent,
  agentSaveFeedback,
  setAgentSaveFeedback,
  handleSelectAiAgentForTraining,
  handleSaveAiAgent,
  handleDeleteAiAgent,
  agentSimMessages,
  agentSimInput,
  setAgentSimInput,
  agentSimLoading,
  handleSendAgentSimMessage,
  waStatus,
  waChats,
  salesCalls,
  supportTickets,
  onNavigatePanelTab,
  showToast,
  DEFAULT_CARLOS_GLOBAL_CONFIG,
  FIXED_CORE_AGENTS_FALLBACK,
  DEMO_URL
}) {
  const [section, setSection] = useState('overview'); // 'overview' | 'behavior' | 'knowledge' | 'integrations' | 'channels' | 'simulator' | 'conversations'
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [newNeverRuleInput, setNewNeverRuleInput] = useState('');

  const isNewAgent = selectedAiAgentId === '__new__';
  const isSofia = selectedAiAgentId === 'agent_comercial_sofia';
  const isCondoMaster = selectedAiAgentId === 'agent_condominios_base';

  const studio = useMemo(() => {
    const fallback = getDefaultStudioConfig(selectedAiAgentId, agentForm.shortName);
    const raw = agentForm.studioConfig || {};
    return {
      tone: raw.tone || fallback.tone,
      avatarEmoji: raw.avatarEmoji || fallback.avatarEmoji,
      welcomeMessage: raw.welcomeMessage !== undefined ? raw.welcomeMessage : fallback.welcomeMessage,
      neverDoRules: Array.isArray(raw.neverDoRules) ? raw.neverDoRules : fallback.neverDoRules,
      handoffRules: {
        ...fallback.handoffRules,
        ...(raw.handoffRules || {})
      },
      businessInfo: {
        ...fallback.businessInfo,
        ...(raw.businessInfo || {})
      }
    };
  }, [agentForm.studioConfig, agentForm.shortName, selectedAiAgentId]);

  const updateStudio = (patchFn) => {
    if (playbookDirtyRef) playbookDirtyRef.current = true;
    setAgentForm((prev) => {
      const base = {
        ...getDefaultStudioConfig(selectedAiAgentId, prev.shortName),
        ...(prev.studioConfig || {})
      };
      const next = typeof patchFn === 'function' ? patchFn(base) : { ...base, ...patchFn };
      return { ...prev, studioConfig: next };
    });
  };

  const activeInstructionsText = isSofia
    ? playbookForm.customInstructions ?? ''
    : isCondoMaster
    ? playbookForm.carlosGlobalConfig?.globalPersonalityAndTone ?? ''
    : agentForm.trainingInstructions ?? '';

  const setActiveInstructionsText = (val) => {
    if (playbookDirtyRef) playbookDirtyRef.current = true;
    if (isSofia) {
      setPlaybookForm((prev) => ({ ...prev, customInstructions: val }));
      setAgentForm((prev) => ({ ...prev, trainingInstructions: val }));
    } else if (isCondoMaster) {
      setPlaybookForm((prev) => ({
        ...prev,
        carlosGlobalConfig: {
          ...(prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG),
          globalPersonalityAndTone: val
        }
      }));
    } else {
      setAgentForm((prev) => ({ ...prev, trainingInstructions: val }));
    }
  };

  const compiledFullPrompt = useMemo(() => {
    const toneDesc =
      studio.tone === 'profesional'
        ? 'Profesional: cortés, sereno y estructurado.'
        : studio.tone === 'directo'
        ? 'Directo: respuestas breves, claras y al grano.'
        : 'Cercano: cálido, empático y natural.';
    const neverLines = (studio.neverDoRules || []).map((r, i) => `${i + 1}. ${r}`).join('\n');
    const handoffChecks = [
      studio.handoffRules.complaint && '- Queja o descontento del usuario',
      studio.handoffRules.urgency && '- Urgencia o emergencia operativa',
      studio.handoffRules.asksHuman && '- Solicita expresamente hablar con una persona',
      studio.handoffRules.unknownAnswer && '- Pregunta fuera del conocimiento configurado',
      studio.handoffRules.extraRule && `- Regla adicional: ${studio.handoffRules.extraRule}`
    ]
      .filter(Boolean)
      .join('\n');
    const activeSkills = (agentForm.skills || []).filter((s) => s.active !== false);
    const skillsText = activeSkills
      .map(
        (s, idx) =>
          `[SKILL ${idx + 1}: ${s.title}]\nDisparador: ${s.triggerWhen || 'General'}\nDatos: ${s.requiredData || 'N/A'}\nReglas: ${s.instructions || ''}`
      )
      .join('\n\n');

    return [
      `IDENTIDAD: ${agentForm.name || 'Nuevo Agente IA'} (${agentForm.role || 'Especialista IA'})`,
      `TONO: ${toneDesc}`,
      `MENSAJE DE BIENVENIDA:\n${studio.welcomeMessage || '(Sin definir)'}`,
      `\nINSTRUCCIONES MAESTRAS:\n${activeInstructionsText || '(Sin instrucciones aún)'}`,
      neverLines ? `\nLÍMITES (COSAS QUE NUNCA DEBE HACER):\n${neverLines}` : '',
      handoffChecks ? `\nESCALADO A UNA PERSONA:\n${handoffChecks}` : '',
      skillsText ? `\nHABILIDADES ACTIVAS (${activeSkills.length}):\n${skillsText}` : ''
    ]
      .filter(Boolean)
      .join('\n');
  }, [agentForm, studio, activeInstructionsText]);

  const activeSkillsCount = isCondoMaster
    ? 5 + (playbookForm.carlosGlobalConfig?.customSkills || []).length
    : (agentForm.skills || []).filter((s) => s.active !== false).length;

  const pendingHumanCount = useMemo(() => {
    const pendingSupport = (supportTickets || []).filter((t) => t.status !== 'resuelto' && t.status !== 'completado').length;
    const hotLeads = (salesCalls || []).filter((c) => c.status === 'pendiente' || c.needsHumanAttention).length;
    return pendingSupport + hotLeads;
  }, [supportTickets, salesCalls]);

  const totalConversations = Array.isArray(waChats) ? waChats.length : 0;
  const waConnected = Boolean(waStatus?.connected);
  const agentActive = agentForm.active !== false;

  const handleToggleAgentActive = () => {
    const nextActive = agentForm.active === false;
    if (playbookDirtyRef) playbookDirtyRef.current = true;
    setAgentForm((prev) => ({ ...prev, active: nextActive }));
    handleSaveAiAgent(null, { active: nextActive });
  };

  const handleAddNeverRule = () => {
    const trimmed = newNeverRuleInput.trim();
    if (!trimmed) return;
    updateStudio((prev) => ({
      ...prev,
      neverDoRules: [...(prev.neverDoRules || []), trimmed]
    }));
    setNewNeverRuleInput('');
  };

  const navItems = [
    { id: 'overview', label: 'Resumen' },
    { id: 'behavior', label: 'Comportamiento' },
    { id: 'knowledge', label: 'Conocimiento' },
    { id: 'integrations', label: 'Integraciones' },
    { id: 'channels', label: 'Canales' },
    { id: 'simulator', label: 'Probar' },
    { id: 'conversations', label: 'Conversaciones', badge: pendingHumanCount > 0 ? pendingHumanCount : null }
  ];

  const handlePickAgentFromSidebar = (target) => {
    handleSelectAiAgentForTraining(target);
    if (target === '__new__') {
      setSection('behavior');
    }
  };

  return (
    <div className="ia-studio-shell">
      {/* LEFT STUDIO SIDEBAR */}
      <aside className="ia-studio-sidebar">
        <div className="ia-studio-brand-bar">
          <div>
            <div className="ia-studio-brand-title">IA Condo Studio</div>
            <div className="ia-studio-brand-sub">Centro de Agentes IA</div>
          </div>
          <span className={`ia-studio-live-pill ${agentActive ? '' : 'is-paused'}`}>
            <span className="ia-studio-live-dot" />
            {agentActive ? 'Activo' : 'Pausa'}
          </span>
        </div>

        {/* Selector de Agente Activo */}
        <div className="ia-studio-agent-picker">
          <div className="ia-studio-picker-eyebrow">
            <span>AGENTE ACTIVO</span>
            <span>{catalogAiAgents.length} agentes</span>
          </div>

          <select
            className="ia-studio-agent-select"
            value={selectedAiAgentId}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '__new__') {
                handlePickAgentFromSidebar('__new__');
              } else {
                const found = catalogAiAgents.find((a) => a.id === val);
                if (found) handlePickAgentFromSidebar(found);
              }
            }}
          >
            {catalogAiAgents.map((ag) => (
              <option key={ag.id} value={ag.id}>
                {ag.shortName || ag.name}
              </option>
            ))}
            <option value="__new__">+ Crear nuevo agente...</option>
          </select>

          <div className="ia-studio-agent-quick-list">
            {catalogAiAgents.map((ag) => {
              const selected = selectedAiAgentId === ag.id;
              const fallbackEmoji = getDefaultStudioConfig(ag.id).avatarEmoji;
              const chipEmoji = ag.studioConfig?.avatarEmoji || fallbackEmoji;
              return (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => handlePickAgentFromSidebar(ag)}
                  className={`ia-studio-agent-chip ${selected ? 'is-selected' : ''}`}
                  title={ag.role}
                >
                  <span className="ia-studio-agent-chip-left">
                    {ag.avatarUrl ? (
                      <img
                        src={ag.avatarUrl}
                        alt={ag.shortName || ag.name}
                        style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                      />
                    ) : (
                      <span style={{ fontSize: '0.92rem', flexShrink: 0 }}>{chipEmoji}</span>
                    )}
                    <span className="ia-studio-agent-chip-name">{ag.shortName || ag.name}</span>
                  </span>
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: ag.active !== false ? '#10b981' : '#f59e0b',
                      flexShrink: 0
                    }}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handlePickAgentFromSidebar('__new__')}
            className={`ia-studio-new-agent-btn ${isNewAgent ? 'is-selected' : ''}`}
          >
            + Nuevo Agente IA
          </button>
        </div>

        {/* Navigation Rail */}
        <nav className="ia-studio-nav" aria-label="Secciones del Agente IA">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`ia-studio-nav-item ${section === item.id ? 'is-active' : ''}`}
            >
              <NavIcon name={item.id} />
              <span>{item.label}</span>
              {item.badge ? <span className="ia-studio-nav-badge">{item.badge}</span> : null}
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN STUDIO WORKSPACE */}
      <div className="ia-studio-main">
        {agentSaveFeedback && (
          <div className={`ia-studio-toast-banner ${agentSaveFeedback.type === 'error' ? 'is-error' : ''}`}>
            {agentSaveFeedback.text}
          </div>
        )}

        {/* ============================================================
            1. RESUMEN (OVERVIEW — Screenshot 1)
           ============================================================ */}
        {section === 'overview' && (
          <>
            <div className="ia-studio-hero">
              <div className="ia-studio-hero-top">
                <div className="ia-studio-hero-avatar">
                  {agentForm.avatarUrl ? (
                    <img src={agentForm.avatarUrl} alt={agentForm.shortName || 'Agente'} />
                  ) : (
                    <span>{studio.avatarEmoji}</span>
                  )}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="ia-studio-hero-name-row">
                    <h2 className="ia-studio-hero-title">
                      {agentForm.shortName || agentForm.name || 'Nuevo Agente'} · {agentForm.role || 'IA Condo'}
                    </h2>
                    <span className={`ia-studio-hero-status ${agentActive ? '' : 'is-paused'}`}>
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: agentActive ? '#34d399' : '#fbbf24'
                        }}
                      />
                      {agentActive ? 'Asistente encendido' : 'Asistente en pausa'}
                    </span>
                  </div>
                  <p className="ia-studio-hero-desc">
                    {agentForm.description ||
                      'Atendiendo automáticamente por WhatsApp y chat web según el comportamiento y las reglas configuradas.'}
                  </p>
                </div>
              </div>

              <div className="ia-studio-hero-actions">
                <button type="button" onClick={handleToggleAgentActive} className="ia-studio-hero-btn">
                  <span>{agentActive ? '⏻' : '▶'}</span>
                  <span>{agentActive ? 'Poner asistente en pausa' : 'Encender asistente'}</span>
                </button>
                <button type="button" onClick={() => setSection('behavior')} className="ia-studio-hero-btn-ghost">
                  <span>⚙️</span>
                  <span>Editar comportamiento</span>
                </button>
                <button type="button" onClick={() => setSection('simulator')} className="ia-studio-hero-btn-ghost">
                  <span>🧪</span>
                  <span>Probar en simulador</span>
                </button>
              </div>
            </div>

            {/* 4 KPI CARDS */}
            <div className="ia-studio-kpi-grid">
              <div className="ia-studio-kpi-card">
                <div className="ia-studio-kpi-top">
                  <span className="ia-studio-kpi-label">CONVERSACIONES</span>
                  <span style={{ color: '#0f766e' }}><NavIcon name="conversations" /></span>
                </div>
                <div className="ia-studio-kpi-value-row">
                  <span className="ia-studio-kpi-value">{totalConversations}</span>
                  <span className="ia-studio-kpi-meta">en WhatsApp</span>
                </div>
                <button type="button" className="ia-studio-kpi-link" onClick={() => onNavigatePanelTab?.('chats')}>
                  Abrir bandeja →
                </button>
              </div>

              <div className="ia-studio-kpi-card">
                <div className="ia-studio-kpi-top">
                  <span className="ia-studio-kpi-label">LEADS Y DEMO AGENDA</span>
                  <span style={{ color: '#0f766e' }}>📅</span>
                </div>
                <div className="ia-studio-kpi-value-row">
                  <span className="ia-studio-kpi-value">{(salesCalls || []).length}</span>
                  <span className="ia-studio-kpi-meta">prospectos activos</span>
                </div>
                <button type="button" className="ia-studio-kpi-link" onClick={() => onNavigatePanelTab?.('agenda')}>
                  Ver agenda comercial →
                </button>
              </div>

              <div className="ia-studio-kpi-card">
                <div className="ia-studio-kpi-top">
                  <span className="ia-studio-kpi-label">ESPERAN A UNA PERSONA</span>
                  <span style={{ color: '#d97706' }}>⚠️</span>
                </div>
                <div className="ia-studio-kpi-value-row">
                  <span className="ia-studio-kpi-value">{pendingHumanCount}</span>
                  <span className="ia-studio-kpi-meta">pendientes</span>
                </div>
                <button type="button" className="ia-studio-kpi-link is-amber" onClick={() => onNavigatePanelTab?.('soporte')}>
                  Atender ahora →
                </button>
              </div>

              <div className="ia-studio-kpi-card">
                <div className="ia-studio-kpi-top">
                  <span className="ia-studio-kpi-label">HABILIDADES ACTIVAS</span>
                  <span style={{ color: '#0f766e' }}>⚡</span>
                </div>
                <div className="ia-studio-kpi-value-row">
                  <span className="ia-studio-kpi-value">{activeSkillsCount}</span>
                  <span className="ia-studio-kpi-meta">skills entrenadas</span>
                </div>
                <button type="button" className="ia-studio-kpi-link" onClick={() => setSection('simulator')}>
                  Probar en el simulador →
                </button>
              </div>
            </div>

            {/* ESTADO DE CANALES + INTEGRACIONES */}
            <div className="ia-studio-2col">
              <div className="ia-studio-card">
                <div className="ia-studio-card-head">
                  <h3 className="ia-studio-card-title">Estado de los canales</h3>
                  <button type="button" className="ia-studio-kpi-link" onClick={() => setSection('channels')}>
                    Gestionar canales →
                  </button>
                </div>
                <div className="ia-studio-channel-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ fontSize: '1.2rem' }}>📱</span>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>WhatsApp Oficial</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {waConnected ? waStatus?.phone || '0422-2537239 · En línea' : 'Sin conectar'}
                      </div>
                    </div>
                  </div>
                  <span className={`ia-studio-status-tag ${waConnected ? 'is-on' : ''}`}>
                    {waConnected ? 'Conectado' : 'Sin conectar'}
                  </span>
                </div>

                <div className="ia-studio-channel-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ fontSize: '1.2rem' }}>🌐</span>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>Chat en la web y App</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Burbuja activa en iacondo.com y app.iacondo.com
                      </div>
                    </div>
                  </div>
                  <span className="ia-studio-status-tag is-on">Activo</span>
                </div>
              </div>

              <div className="ia-studio-card">
                <div className="ia-studio-card-head">
                  <h3 className="ia-studio-card-title">🔌 Integraciones del negocio</h3>
                  <button type="button" className="ia-studio-kpi-link" onClick={() => setSection('integrations')}>
                    Conectar o configurar →
                  </button>
                </div>
                <div className="ia-studio-integration-grid">
                  <div className="ia-studio-integration-tile">
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>Google Gemini IA</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Motor conversacional</div>
                    </div>
                    <span className="ia-studio-status-tag is-on">Activo</span>
                  </div>
                  <div className="ia-studio-integration-tile">
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>Google Calendar</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Invitaciones .ics</div>
                    </div>
                    <span className={`ia-studio-status-tag ${playbookForm.humanAgentCalendarEmail ? 'is-on' : ''}`}>
                      {playbookForm.humanAgentCalendarEmail ? 'Activo' : 'Sin conectar'}
                    </span>
                  </div>
                  <div className="ia-studio-integration-tile">
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>MongoDB Atlas</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Memoria y CRM</div>
                    </div>
                    <span className="ia-studio-status-tag is-on">Conectado</span>
                  </div>
                  <div className="ia-studio-integration-tile">
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>App IA Condo</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Pases QR y Recibos</div>
                    </div>
                    <span className="ia-studio-status-tag is-on">Sincronizado</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ============================================================
            2. COMPORTAMIENTO (PERSONALIDAD Y REGLAS — Screenshots 2, 3 & 4)
           ============================================================ */}
        {section === 'behavior' && (
          <form onSubmit={handleSaveAiAgent} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div className="ia-studio-page-header">
              <div>
                <div className="ia-studio-eyebrow">
                  <NavIcon name="behavior" />
                  <span>PERSONALIDAD Y REGLAS</span>
                </div>
                <h2 className="ia-studio-page-title">
                  {isNewAgent ? 'Crear nuevo asistente IA' : 'Comportamiento del asistente'}
                </h2>
                <p className="ia-studio-page-sub">
                  Define cómo se presenta, con qué tono habla, sus instrucciones maestras y cuándo pasa la conversación a tu equipo.
                </p>
              </div>
              <div className="ia-studio-header-actions">
                <button type="button" className="ia-studio-btn-secondary" onClick={() => setPromptModalOpen(true)}>
                  <span>👁️</span>
                  <span>Ver el prompt completo</span>
                </button>
                <button type="submit" disabled={savingAiAgent} className="ia-studio-btn-primary">
                  <span>💾</span>
                  <span>{savingAiAgent ? 'Guardando...' : isNewAgent ? 'Crear asistente' : 'Guardar cambios'}</span>
                </button>
              </div>
            </div>

            {/* CARD 1: IDENTIDAD Y TONO */}
            <div className="ia-studio-card">
              <h3 className="ia-studio-card-title">✨ Identidad y tono de comunicación</h3>

              <div className="ia-studio-2col">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div className="ia-studio-field">
                    <label className="ia-studio-label">Nombre del asistente *</label>
                    <input
                      type="text"
                      required
                      className="ia-studio-input"
                      placeholder="Ej. Sofía — Agente de Comercialización"
                      value={agentForm.name ?? ''}
                      onChange={(e) => {
                        if (playbookDirtyRef) playbookDirtyRef.current = true;
                        const val = e.target.value;
                        setAgentForm((prev) => ({
                          ...prev,
                          name: val,
                          shortName: val.split('—')[0].trim()
                        }));
                      }}
                    />
                    <span className="ia-studio-help">
                      En el primer mensaje se presentará como asistente virtual de IA Condo con este nombre.
                    </span>
                  </div>

                  <div className="ia-studio-field">
                    <label className="ia-studio-label">Especialidad / Rol *</label>
                    <input
                      type="text"
                      required
                      className="ia-studio-input"
                      placeholder="Ej. Atención Comercial y Onboarding IA Condo"
                      value={agentForm.role ?? ''}
                      onChange={(e) => {
                        if (playbookDirtyRef) playbookDirtyRef.current = true;
                        setAgentForm((prev) => ({ ...prev, role: e.target.value }));
                      }}
                    />
                  </div>
                </div>

                {/* Avatar selector + Foto Upload */}
                <div className="ia-studio-field">
                  <label className="ia-studio-label">Avatar del asistente</label>
                  <div className="ia-studio-avatar-grid">
                    {AVATAR_EMOJI_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => updateStudio({ avatarEmoji: emoji })}
                        className={`ia-studio-avatar-opt ${studio.avatarEmoji === emoji && !agentForm.avatarUrl ? 'is-selected' : ''}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                    {agentForm.avatarUrl && (
                      <img
                        src={agentForm.avatarUrl}
                        alt="Foto del agente"
                        style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', border: '2px solid #0f766e' }}
                      />
                    )}
                    <label className="ia-studio-btn-secondary" style={{ padding: '0.42rem 0.78rem', fontSize: '0.76rem' }}>
                      ⬆️ Subir foto real
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const img = new Image();
                            img.onload = () => {
                              const canvas = document.createElement('canvas');
                              const size = 240;
                              canvas.width = size;
                              canvas.height = size;
                              const ctx = canvas.getContext('2d');
                              const minSide = Math.min(img.width, img.height);
                              const sx = (img.width - minSide) / 2;
                              const sy = (img.height - minSide) / 2;
                              ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
                              const compressed = canvas.toDataURL('image/jpeg', 0.84);
                              if (playbookDirtyRef) playbookDirtyRef.current = true;
                              setAgentSaveFeedback?.(null);
                              setAgentForm((prev) => ({ ...prev, avatarUrl: compressed }));
                            };
                            img.src = ev.target.result;
                          };
                          reader.readAsDataURL(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {agentForm.avatarUrl && (
                      <button
                        type="button"
                        className="ia-studio-btn-danger-ghost"
                        onClick={() => {
                          if (playbookDirtyRef) playbookDirtyRef.current = true;
                          setAgentForm((prev) => ({ ...prev, avatarUrl: '' }));
                        }}
                      >
                        Quitar foto
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* TONO DEL ASISTENTE (3 CARDS) */}
              <div className="ia-studio-field">
                <label className="ia-studio-label">Tono del asistente</label>
                <div className="ia-studio-tone-grid">
                  {[
                    {
                      id: 'cercano',
                      name: 'Cercano',
                      desc: 'Cálido, empático y natural. Tutea al usuario y transmite cercanía.'
                    },
                    {
                      id: 'profesional',
                      name: 'Profesional',
                      desc: 'Cortés, sereno y estructurado. Ideal para juntas de condominio y administración.'
                    },
                    {
                      id: 'directo',
                      name: 'Directo',
                      desc: 'Respuestas muy breves, claras y al grano para resolver o agendar en segundos.'
                    }
                  ].map((t) => {
                    const selected = studio.tone === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => updateStudio({ tone: t.id })}
                        className={`ia-studio-tone-card ${selected ? 'is-selected' : ''}`}
                      >
                        <div className="ia-studio-tone-head">
                          <span className="ia-studio-tone-name">{t.name}</span>
                          <span className="ia-studio-radio-dot">{selected ? '✓' : ''}</span>
                        </div>
                        <span className="ia-studio-tone-desc">{t.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MENSAJE DE BIENVENIDA */}
              <div className="ia-studio-field">
                <label className="ia-studio-label">Mensaje de bienvenida</label>
                <textarea
                  rows={2}
                  className="ia-studio-textarea"
                  value={studio.welcomeMessage}
                  onChange={(e) => updateStudio({ welcomeMessage: e.target.value })}
                  placeholder="¡Hola! Soy el asistente virtual de IA Condo 😊 ¿En qué te puedo ayudar hoy?"
                />
              </div>
            </div>

            {/* CARD 2: INSTRUCCIONES Y LÍMITES DEL ASISTENTE (Screenshot 2) */}
            <div className="ia-studio-card">
              <div className="ia-studio-card-head">
                <h3 className="ia-studio-card-title">🛡️ Instrucciones y límites del asistente</h3>
                {(isSofia || isCondoMaster) && (
                  <button
                    type="button"
                    className="ia-studio-btn-secondary"
                    style={{ padding: '0.38rem 0.72rem', fontSize: '0.75rem' }}
                    onClick={() => {
                      if (playbookDirtyRef) playbookDirtyRef.current = true;
                      if (isSofia) {
                        const defSofia = FIXED_CORE_AGENTS_FALLBACK.find((a) => a.id === 'agent_comercial_sofia');
                        if (defSofia) {
                          setPlaybookForm((prev) => ({ ...prev, customInstructions: defSofia.trainingInstructions }));
                          setAgentForm((prev) => ({
                            ...prev,
                            trainingInstructions: defSofia.trainingInstructions,
                            skills: defSofia.skills
                          }));
                        }
                      } else if (isCondoMaster) {
                        setPlaybookForm((prev) => ({ ...prev, carlosGlobalConfig: DEFAULT_CARLOS_GLOBAL_CONFIG }));
                      }
                      showToast?.('↺ Instrucciones restauradas (pulsa Guardar cambios para confirmar)');
                    }}
                  >
                    ↺ Restaurar por defecto
                  </button>
                )}
              </div>

              <div className="ia-studio-field">
                <label className="ia-studio-label">Instrucciones en texto libre</label>
                <textarea
                  rows={8}
                  className="ia-studio-textarea"
                  value={activeInstructionsText}
                  onChange={(e) => setActiveInstructionsText(e.target.value)}
                  placeholder="Indica cómo debe razonar, saludar, responder preguntas y guiar a los usuarios..."
                />
              </div>

              {/* COSAS QUE NUNCA DEBE HACER */}
              <div className="ia-studio-field">
                <label className="ia-studio-label">Cosas que nunca debe hacer</label>
                <span className="ia-studio-help">
                  Además de las reglas fijas de seguridad de IA Condo, añade límites específicos para este agente:
                </span>

                <div className="ia-studio-rule-list" style={{ marginTop: '0.25rem' }}>
                  {(studio.neverDoRules || []).map((rule, idx) => (
                    <div key={idx} className="ia-studio-rule-row">
                      <span>{rule}</span>
                      <button
                        type="button"
                        className="ia-studio-rule-remove"
                        title="Quitar límite"
                        onClick={() =>
                          updateStudio((prev) => ({
                            ...prev,
                            neverDoRules: (prev.neverDoRules || []).filter((_, i) => i !== idx)
                          }))
                        }
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
                  <input
                    type="text"
                    className="ia-studio-input"
                    placeholder="Añadir nueva regla que el agente nunca debe romper..."
                    value={newNeverRuleInput}
                    onChange={(e) => setNewNeverRuleInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddNeverRule();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="ia-studio-btn-secondary"
                    onClick={handleAddNeverRule}
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    + Añadir límite
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 3: CUÁNDO PASAR LA CONVERSACIÓN A UNA PERSONA (Screenshot 3) */}
            <div className="ia-studio-card">
              <div>
                <h3 className="ia-studio-card-title">👤 Cuándo pasar la conversación a una persona</h3>
                <p className="ia-studio-card-sub">
                  Cuando se cumpla cualquiera de estas condiciones, el asistente marcará la conversación como «Necesita atención» y avisará a tu equipo.
                </p>
              </div>

              <div className="ia-studio-check-grid">
                {[
                  {
                    key: 'complaint',
                    title: 'Queja o descontento',
                    desc: 'El cliente o vecino muestra enfado, insatisfacción o presenta un reclamo.'
                  },
                  {
                    key: 'urgency',
                    title: 'Urgencia',
                    desc: 'Emergencia en el condominio, problema crítico de acceso o soporte inmediato.'
                  },
                  {
                    key: 'asksHuman',
                    title: 'Pide hablar con alguien',
                    desc: 'Solicita expresamente ser atendido por una persona del equipo humano.'
                  },
                  {
                    key: 'unknownAnswer',
                    title: 'No sabe la respuesta',
                    desc: 'Pregunta algo que no aparece en el conocimiento configurado del negocio.'
                  }
                ].map((opt) => {
                  const checked = Boolean(studio.handoffRules[opt.key]);
                  return (
                    <label key={opt.key} className={`ia-studio-check-card ${checked ? 'is-checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const val = e.target.checked;
                          updateStudio((prev) => ({
                            ...prev,
                            handoffRules: { ...(prev.handoffRules || {}), [opt.key]: val }
                          }));
                        }}
                      />
                      <div>
                        <div className="ia-studio-check-title">{opt.title}</div>
                        <div className="ia-studio-check-desc">{opt.desc}</div>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="ia-studio-field">
                <label className="ia-studio-label">Regla adicional en texto libre</label>
                <input
                  type="text"
                  className="ia-studio-input"
                  placeholder="Ej. Pasar a un asesor si el condominio supera las 150 viviendas o solicita demo presencial..."
                  value={studio.handoffRules.extraRule || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateStudio((prev) => ({
                      ...prev,
                      handoffRules: { ...(prev.handoffRules || {}), extraRule: val }
                    }));
                  }}
                />
              </div>

              {!isNewAgent && !agentForm.isFixedCore && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '0.5rem', borderTop: '1px solid #e3ebe8' }}>
                  <button
                    type="button"
                    className="ia-studio-btn-danger-ghost"
                    onClick={() => handleDeleteAiAgent(agentForm.id, agentForm.name)}
                  >
                    🗑️ Eliminar este agente personalizado
                  </button>
                </div>
              )}
            </div>
          </form>
        )}

        {/* ============================================================
            3. CONOCIMIENTO (BASE DE INFORMACIÓN + SKILLS — Screenshot 5)
           ============================================================ */}
        {section === 'knowledge' && (
          <form onSubmit={handleSaveAiAgent} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div className="ia-studio-page-header">
              <div>
                <div className="ia-studio-eyebrow">
                  <NavIcon name="knowledge" />
                  <span>BASE DE INFORMACIÓN</span>
                </div>
                <h2 className="ia-studio-page-title">Conocimiento del negocio</h2>
                <p className="ia-studio-page-sub">
                  Datos oficiales de IA Condo, propósito del asistente y habilidades (Skills) que utiliza para resolver gestiones.
                </p>
              </div>
              <div className="ia-studio-header-actions">
                <button type="submit" disabled={savingAiAgent} className="ia-studio-btn-primary">
                  <span>💾</span>
                  <span>{savingAiAgent ? 'Guardando...' : 'Guardar cambios'}</span>
                </button>
              </div>
            </div>

            {/* CARD 1: DATOS DEL NEGOCIO */}
            <div className="ia-studio-card">
              <h3 className="ia-studio-card-title">🏢 Datos del negocio</h3>
              <div className="ia-studio-2col">
                <div className="ia-studio-field">
                  <label className="ia-studio-label">Nombre del negocio</label>
                  <input
                    type="text"
                    className="ia-studio-input"
                    value={studio.businessInfo.businessName || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateStudio((prev) => ({
                        ...prev,
                        businessInfo: { ...(prev.businessInfo || {}), businessName: val }
                      }));
                    }}
                  />
                </div>
                <div className="ia-studio-field">
                  <label className="ia-studio-label">Teléfono / WhatsApp de contacto</label>
                  <input
                    type="text"
                    className="ia-studio-input"
                    value={isSofia ? playbookForm.humanAgentWhatsapp ?? '' : studio.businessInfo.contactPhone || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isSofia) {
                        if (playbookDirtyRef) playbookDirtyRef.current = true;
                        setPlaybookForm((prev) => ({ ...prev, humanAgentWhatsapp: val }));
                      }
                      updateStudio((prev) => ({
                        ...prev,
                        businessInfo: { ...(prev.businessInfo || {}), contactPhone: val }
                      }));
                    }}
                  />
                </div>
                <div className="ia-studio-field">
                  <label className="ia-studio-label">Dirección física / Identificación</label>
                  <input
                    type="text"
                    className="ia-studio-input"
                    value={studio.businessInfo.address || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateStudio((prev) => ({
                        ...prev,
                        businessInfo: { ...(prev.businessInfo || {}), address: val }
                      }));
                    }}
                  />
                </div>
                <div className="ia-studio-field">
                  <label className="ia-studio-label">Sitio web</label>
                  <input
                    type="text"
                    className="ia-studio-input"
                    value={studio.businessInfo.website || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateStudio((prev) => ({
                        ...prev,
                        businessInfo: { ...(prev.businessInfo || {}), website: val }
                      }));
                    }}
                  />
                </div>
              </div>

              <div className="ia-studio-field">
                <label className="ia-studio-label">¿A qué se dedica el asistente / negocio?</label>
                <textarea
                  rows={3}
                  className="ia-studio-textarea"
                  value={agentForm.description ?? ''}
                  onChange={(e) => {
                    if (playbookDirtyRef) playbookDirtyRef.current = true;
                    setAgentForm((prev) => ({ ...prev, description: e.target.value }));
                  }}
                  placeholder={`Ej. Asistente oficial de IA Condo (${DEMO_URL}) especializado en control de acceso, contabilidad y comunicación vecinal...`}
                />
              </div>
            </div>

            {/* CARD 2: HABILIDADES (SKILLS) DEL AGENTE */}
            {isCondoMaster ? (
              <div className="ia-studio-card">
                <div className="ia-studio-card-head">
                  <div>
                    <h3 className="ia-studio-card-title">⚡ Habilidades Maestras de los Condominios (5 Base + Personalizadas)</h3>
                    <p className="ia-studio-card-sub">
                      Cada condominio hereda automáticamente estas habilidades y define su propio nombre local (ej. Carlos en Semeruco).
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ia-studio-btn-secondary"
                    onClick={() => {
                      if (playbookDirtyRef) playbookDirtyRef.current = true;
                      setPlaybookForm((prev) => {
                        const cfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                        return {
                          ...prev,
                          carlosGlobalConfig: {
                            ...cfg,
                            customSkills: [
                              ...(cfg.customSkills || []),
                              {
                                id: `global_skill_${Date.now()}`,
                                icon: '⚡',
                                title: 'Nueva Habilidad Global',
                                triggerWhen: '',
                                requiredData: '',
                                instructions: '',
                                active: true
                              }
                            ]
                          }
                        };
                      });
                    }}
                  >
                    + Agregar habilidad global
                  </button>
                </div>

                {[
                  { key: 'guestInvitation', title: '🎟️ #1 · Invitaciones de Visita (QR, Cédula y Placa)' },
                  { key: 'deliveryPass', title: '🛵 #2 · Pases de Delivery y Servicios (Vigencia 2h)' },
                  { key: 'gateAndAuthorized', title: '🔑 #3 · Acceso Fijo al Portón y Autorizados' },
                  { key: 'paymentsAndReceipts', title: '🏦 #4 · Pagos, Recibos PDF y Conciliación' },
                  { key: 'agendaAndProviders', title: '📒 #5 · Agenda de Contactos y Proveedores' }
                ].map((rule) => (
                  <div key={rule.key} className="ia-studio-skill-card">
                    <label className="ia-studio-label">{rule.title}</label>
                    <textarea
                      rows={4}
                      className="ia-studio-textarea"
                      value={
                        playbookForm.carlosGlobalConfig?.taskRules?.[rule.key] ??
                        DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules[rule.key] ??
                        ''
                      }
                      onChange={(e) => {
                        if (playbookDirtyRef) playbookDirtyRef.current = true;
                        const val = e.target.value;
                        setPlaybookForm((prev) => ({
                          ...prev,
                          carlosGlobalConfig: {
                            ...(prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG),
                            taskRules: {
                              ...(prev.carlosGlobalConfig?.taskRules || DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules),
                              [rule.key]: val
                            }
                          }
                        }));
                      }}
                    />
                  </div>
                ))}

                {(playbookForm.carlosGlobalConfig?.customSkills || []).map((sk, sIdx) => (
                  <div key={sk.id || sIdx} className="ia-studio-skill-card">
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input
                        type="text"
                        className="ia-studio-input"
                        style={{ width: 52, textAlign: 'center' }}
                        value={sk.icon || '⚡'}
                        onChange={(e) => {
                          if (playbookDirtyRef) playbookDirtyRef.current = true;
                          const val = e.target.value;
                          setPlaybookForm((prev) => {
                            const cfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                            const list = [...(cfg.customSkills || [])];
                            list[sIdx] = { ...list[sIdx], icon: val };
                            return { ...prev, carlosGlobalConfig: { ...cfg, customSkills: list } };
                          });
                        }}
                      />
                      <input
                        type="text"
                        className="ia-studio-input"
                        style={{ flex: 1, fontWeight: 700 }}
                        value={sk.title || ''}
                        placeholder="Nombre de la habilidad"
                        onChange={(e) => {
                          if (playbookDirtyRef) playbookDirtyRef.current = true;
                          const val = e.target.value;
                          setPlaybookForm((prev) => {
                            const cfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                            const list = [...(cfg.customSkills || [])];
                            list[sIdx] = { ...list[sIdx], title: val };
                            return { ...prev, carlosGlobalConfig: { ...cfg, customSkills: list } };
                          });
                        }}
                      />
                      <button
                        type="button"
                        className="ia-studio-btn-danger-ghost"
                        onClick={() => {
                          if (playbookDirtyRef) playbookDirtyRef.current = true;
                          setPlaybookForm((prev) => {
                            const cfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                            return {
                              ...prev,
                              carlosGlobalConfig: {
                                ...cfg,
                                customSkills: (cfg.customSkills || []).filter((_, i) => i !== sIdx)
                              }
                            };
                          });
                        }}
                      >
                        Quitar
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      className="ia-studio-textarea"
                      placeholder="Instrucciones y reglas de esta habilidad..."
                      value={sk.instructions || ''}
                      onChange={(e) => {
                        if (playbookDirtyRef) playbookDirtyRef.current = true;
                        const val = e.target.value;
                        setPlaybookForm((prev) => {
                          const cfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                          const list = [...(cfg.customSkills || [])];
                          list[sIdx] = { ...list[sIdx], instructions: val };
                          return { ...prev, carlosGlobalConfig: { ...cfg, customSkills: list } };
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="ia-studio-card">
                <div className="ia-studio-card-head">
                  <div>
                    <h3 className="ia-studio-card-title">
                      ⚡ Habilidades (Skills) de {agentForm.shortName || agentForm.name || 'este agente'}
                    </h3>
                    <p className="ia-studio-card-sub">
                      Cada skill define cuándo se activa, qué datos solicita y cómo debe responder el agente.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ia-studio-btn-secondary"
                    onClick={() => {
                      if (playbookDirtyRef) playbookDirtyRef.current = true;
                      setAgentForm((prev) => ({
                        ...prev,
                        skills: [
                          ...(prev.skills || []),
                          {
                            id: `skill_${Date.now()}`,
                            icon: '⚡',
                            title: 'Nueva Habilidad',
                            triggerWhen: '',
                            requiredData: '',
                            instructions: '',
                            active: true
                          }
                        ]
                      }));
                    }}
                  >
                    + Agregar habilidad
                  </button>
                </div>

                {(agentForm.skills || []).length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: '#64748b', padding: '0.6rem 0' }}>
                    Todavía no has añadido habilidades modulares a este agente. Pulsa «+ Agregar habilidad» para crear una.
                  </div>
                ) : (
                  (agentForm.skills || []).map((sk, sIdx) => (
                    <div key={sk.id || sIdx} className={`ia-studio-skill-card ${sk.active === false ? 'is-paused' : ''}`}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          className="ia-studio-input"
                          style={{ width: 52, textAlign: 'center' }}
                          value={sk.icon || '⚡'}
                          onChange={(e) => {
                            if (playbookDirtyRef) playbookDirtyRef.current = true;
                            const val = e.target.value;
                            setAgentForm((prev) => {
                              const list = [...(prev.skills || [])];
                              list[sIdx] = { ...list[sIdx], icon: val };
                              return { ...prev, skills: list };
                            });
                          }}
                        />
                        <input
                          type="text"
                          className="ia-studio-input"
                          style={{ flex: '1 1 220px', fontWeight: 700 }}
                          value={sk.title || ''}
                          placeholder="Título de la habilidad..."
                          onChange={(e) => {
                            if (playbookDirtyRef) playbookDirtyRef.current = true;
                            const val = e.target.value;
                            setAgentForm((prev) => {
                              const list = [...(prev.skills || [])];
                              list[sIdx] = { ...list[sIdx], title: val };
                              return { ...prev, skills: list };
                            });
                          }}
                        />
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', fontWeight: 700, color: '#065f46', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={sk.active !== false}
                            onChange={(e) => {
                              if (playbookDirtyRef) playbookDirtyRef.current = true;
                              const checked = e.target.checked;
                              setAgentForm((prev) => {
                                const list = [...(prev.skills || [])];
                                list[sIdx] = { ...list[sIdx], active: checked };
                                return { ...prev, skills: list };
                              });
                            }}
                          />
                          {sk.active === false ? 'Pausada' : 'Activa'}
                        </label>
                        <button
                          type="button"
                          className="ia-studio-btn-danger-ghost"
                          onClick={() => {
                            if (playbookDirtyRef) playbookDirtyRef.current = true;
                            setAgentForm((prev) => ({
                              ...prev,
                              skills: (prev.skills || []).filter((_, i) => i !== sIdx)
                            }));
                          }}
                        >
                          Quitar
                        </button>
                      </div>

                      <div className="ia-studio-2col">
                        <div className="ia-studio-field">
                          <label className="ia-studio-help">🎯 ¿Cuándo se activa?</label>
                          <input
                            type="text"
                            className="ia-studio-input"
                            value={sk.triggerWhen || ''}
                            onChange={(e) => {
                              if (playbookDirtyRef) playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setAgentForm((prev) => {
                                const list = [...(prev.skills || [])];
                                list[sIdx] = { ...list[sIdx], triggerWhen: val };
                                return { ...prev, skills: list };
                              });
                            }}
                          />
                        </div>
                        <div className="ia-studio-field">
                          <label className="ia-studio-help">📋 Datos que solicita / verifica</label>
                          <input
                            type="text"
                            className="ia-studio-input"
                            value={sk.requiredData || ''}
                            onChange={(e) => {
                              if (playbookDirtyRef) playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setAgentForm((prev) => {
                                const list = [...(prev.skills || [])];
                                list[sIdx] = { ...list[sIdx], requiredData: val };
                                return { ...prev, skills: list };
                              });
                            }}
                          />
                        </div>
                      </div>

                      <div className="ia-studio-field">
                        <label className="ia-studio-help">⚡ Reglas de ejecución e instrucciones</label>
                        <textarea
                          rows={4}
                          className="ia-studio-textarea"
                          value={sk.instructions || ''}
                          onChange={(e) => {
                            if (playbookDirtyRef) playbookDirtyRef.current = true;
                            const val = e.target.value;
                            setAgentForm((prev) => {
                              const list = [...(prev.skills || [])];
                              list[sIdx] = { ...list[sIdx], instructions: val };
                              return { ...prev, skills: list };
                            });
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </form>
        )}

        {/* ============================================================
            4. INTEGRACIONES
           ============================================================ */}
        {section === 'integrations' && (
          <form onSubmit={handleSaveAiAgent} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div className="ia-studio-page-header">
              <div>
                <div className="ia-studio-eyebrow">
                  <NavIcon name="integrations" />
                  <span>ECOSISTEMA CONECTADO</span>
                </div>
                <h2 className="ia-studio-page-title">Integraciones del negocio</h2>
                <p className="ia-studio-page-sub">
                  Conexiones activas que alimentan la inteligencia, la agenda y las notificaciones de tus agentes IA Condo.
                </p>
              </div>
              <button type="submit" disabled={savingAiAgent} className="ia-studio-btn-primary">
                <span>💾</span>
                <span>{savingAiAgent ? 'Guardando...' : 'Guardar cambios'}</span>
              </button>
            </div>

            <div className="ia-studio-card">
              <div className="ia-studio-integration-grid">
                <div className="ia-studio-integration-tile">
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>✨ Google Gemini API</div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>gemini-flash-lite-latest · Visión & Chat</div>
                  </div>
                  <span className="ia-studio-status-tag is-on">Conectado</span>
                </div>
                <div className="ia-studio-integration-tile">
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>📱 WhatsApp Cloud / Baileys</div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{waStatus?.phone || '0422-2537239'}</div>
                  </div>
                  <span className={`ia-studio-status-tag ${waConnected ? 'is-on' : ''}`}>
                    {waConnected ? 'Conectado' : 'Sin conectar'}
                  </span>
                </div>
                <div className="ia-studio-integration-tile">
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>📅 Google Calendar (.ics)</div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>Copia ejecutiva de citas y demos</div>
                  </div>
                  <span className={`ia-studio-status-tag ${playbookForm.humanAgentCalendarEmail ? 'is-on' : ''}`}>
                    {playbookForm.humanAgentCalendarEmail ? 'Configurado' : 'Pendiente'}
                  </span>
                </div>
                <div className="ia-studio-integration-tile">
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>🛠️ Profesional Cercano</div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>profesionalcercano.com</div>
                  </div>
                  <span className="ia-studio-status-tag is-on">Integrado</span>
                </div>
              </div>

              <div className="ia-studio-2col" style={{ marginTop: '0.4rem' }}>
                <div className="ia-studio-field">
                  <label className="ia-studio-label">Correos de Agenda Principal (.ics)</label>
                  <input
                    type="text"
                    className="ia-studio-input"
                    value={playbookForm.humanAgentCalendarEmail ?? ''}
                    onChange={(e) => {
                      if (playbookDirtyRef) playbookDirtyRef.current = true;
                      setPlaybookForm((prev) => ({ ...prev, humanAgentCalendarEmail: e.target.value }));
                    }}
                  />
                </div>
                <div className="ia-studio-field">
                  <label className="ia-studio-label">WhatsApp de Respaldo Comercial</label>
                  <input
                    type="tel"
                    className="ia-studio-input"
                    value={playbookForm.humanAgentWhatsapp ?? ''}
                    onChange={(e) => {
                      if (playbookDirtyRef) playbookDirtyRef.current = true;
                      setPlaybookForm((prev) => ({ ...prev, humanAgentWhatsapp: e.target.value }));
                    }}
                  />
                </div>
              </div>
            </div>
          </form>
        )}

        {/* ============================================================
            5. CANALES
           ============================================================ */}
        {section === 'channels' && (
          <form onSubmit={handleSaveAiAgent} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div className="ia-studio-page-header">
              <div>
                <div className="ia-studio-eyebrow">
                  <NavIcon name="channels" />
                  <span>CANALES DE ATENCIÓN</span>
                </div>
                <h2 className="ia-studio-page-title">Canales del asistente</h2>
                <p className="ia-studio-page-sub">
                  Configura en qué canales atiende {agentForm.shortName || agentForm.name || 'este agente'} y verifica la conexión de WhatsApp.
                </p>
              </div>
              <button type="submit" disabled={savingAiAgent} className="ia-studio-btn-primary">
                <span>💾</span>
                <span>{savingAiAgent ? 'Guardando...' : 'Guardar cambios'}</span>
              </button>
            </div>

            <div className="ia-studio-card">
              <div className="ia-studio-channel-row">
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>📱 WhatsApp Oficial IA Condo</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.15rem' }}>
                    {waConnected ? `Conectado como ${waStatus?.phone || '0422-2537239'}` : 'Desconectado — vincula el QR desde la cabecera del Panel'}
                  </div>
                </div>
                <span className={`ia-studio-status-tag ${waConnected ? 'is-on' : ''}`}>
                  {waConnected ? 'En línea' : 'Sin conectar'}
                </span>
              </div>

              <div className="ia-studio-channel-row">
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>🌐 Chat Web & App IA Condo</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.15rem' }}>
                    Activo en iacondo.com, app.iacondo.com y modo Demo interactivo
                  </div>
                </div>
                <span className="ia-studio-status-tag is-on">Activo</span>
              </div>

              <div className="ia-studio-field">
                <label className="ia-studio-label">Etiqueta de canales activos para este agente</label>
                <input
                  type="text"
                  className="ia-studio-input"
                  value={agentForm.channels ?? ''}
                  onChange={(e) => {
                    if (playbookDirtyRef) playbookDirtyRef.current = true;
                    setAgentForm((prev) => ({ ...prev, channels: e.target.value }));
                  }}
                  placeholder="WhatsApp (0422-2537239), Chat Web, Correo"
                />
              </div>
            </div>
          </form>
        )}

        {/* ============================================================
            6. PROBAR (SIMULADOR INTERACTIVO EN VIVO)
           ============================================================ */}
        {section === 'simulator' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div className="ia-studio-page-header">
              <div>
                <div className="ia-studio-eyebrow">
                  <NavIcon name="simulator" />
                  <span>LABORATORIO DE PRUEBAS</span>
                </div>
                <h2 className="ia-studio-page-title">
                  Probar a {agentForm.shortName || agentForm.name || 'tu asistente'}
                </h2>
                <p className="ia-studio-page-sub">
                  Conversa en tiempo real para comprobar cómo responde con su comportamiento, tono y habilidades guardadas.
                </p>
              </div>
              <button
                type="button"
                className="ia-studio-btn-secondary"
                onClick={() => handleSendAgentSimMessage(null, true)}
              >
                🔄 Reiniciar conversación
              </button>
            </div>

            <div className="ia-studio-card">
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {(isCondoMaster
                  ? [
                      'Hola, viene mi hermano a visitarme',
                      'Se llama Gabriel Sáez, viene en carro placa AB123CD por hoy, cédula 14567890',
                      'Viene un delivery de Farmatodo'
                    ]
                  : isSofia
                  ? [
                      'Hola, quiero información para mi condominio',
                      'Somos Residencias Los Mangos, 48 apartamentos con garita',
                      '¿Cuánto cuesta el servicio?'
                    ]
                  : selectedAiAgentId === 'agent_implementacion'
                  ? [
                      'Hola, ya aprobamos IA Condo en la Junta, ¿qué datos necesitan para arrancar?',
                      'Manejamos cuota fija de $25 y cuenta en Banco Activo'
                    ]
                  : [
                      'Hola Amanda, tengo una duda con la conciliación bancaria de mi condominio',
                      '¿Cómo configuro los recordatorios del extracto bancario?'
                    ]
                ).map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={agentSimLoading}
                    onClick={() => handleSendAgentSimMessage(sample, false)}
                    className="ia-studio-btn-secondary"
                    style={{ padding: '0.35rem 0.72rem', fontSize: '0.76rem', borderRadius: '999px' }}
                  >
                    💬 &ldquo;{sample}&rdquo;
                  </button>
                ))}
              </div>

              <div className="ia-studio-sim-box">
                {agentSimMessages.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.84rem', margin: 'auto 0' }}>
                    Toca una frase de ejemplo arriba o escribe un mensaje abajo para probar a{' '}
                    <strong>{agentForm.shortName || agentForm.name}</strong>.
                  </div>
                ) : (
                  agentSimMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`ia-studio-sim-bubble ${m.role === 'user' ? 'is-user' : 'is-assistant'}`}
                    >
                      <div style={{ fontSize: '0.7rem', fontWeight: 800, opacity: 0.78, marginBottom: '0.18rem' }}>
                        {m.role === 'user' ? 'Tú (Prueba)' : agentForm.shortName || agentForm.name}
                      </div>
                      {m.text}
                    </div>
                  ))
                )}
                {agentSimLoading && (
                  <div style={{ fontSize: '0.8rem', color: '#0f766e', fontStyle: 'italic' }}>
                    ⏳ {agentForm.shortName || agentForm.name} está escribiendo...
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.55rem' }}>
                <input
                  type="text"
                  className="ia-studio-input"
                  placeholder={`Escribe un mensaje para ${agentForm.shortName || agentForm.name}...`}
                  value={agentSimInput}
                  onChange={(e) => setAgentSimInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendAgentSimMessage(null, false);
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={agentSimLoading || !agentSimInput.trim()}
                  onClick={() => handleSendAgentSimMessage(null, false)}
                  className="ia-studio-btn-primary"
                  style={{ whiteSpace: 'nowrap' }}
                >
                  Enviar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            7. CONVERSACIONES (ACCESO RÁPIDO A BANDEJA)
           ============================================================ */}
        {section === 'conversations' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div className="ia-studio-page-header">
              <div>
                <div className="ia-studio-eyebrow">
                  <NavIcon name="conversations" />
                  <span>BANDEJA DE ATENCIÓN</span>
                </div>
                <h2 className="ia-studio-page-title">Conversaciones recientes</h2>
                <p className="ia-studio-page-sub">
                  Vista rápida de los últimos chats atendidos por IA Condo y conversaciones que esperan a una persona.
                </p>
              </div>
              <div className="ia-studio-header-actions">
                <button type="button" className="ia-studio-btn-secondary" onClick={() => onNavigatePanelTab?.('soporte')}>
                  🎧 Ir a Soporte ({pendingHumanCount})
                </button>
                <button type="button" className="ia-studio-btn-primary" onClick={() => onNavigatePanelTab?.('chats')}>
                  💬 Abrir bandeja completa →
                </button>
              </div>
            </div>

            <div className="ia-studio-card">
              {(waChats || []).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0', color: '#64748b', fontSize: '0.86rem' }}>
                  No hay conversaciones recientes cargadas todavía. Abre la bandeja completa para sincronizar chats de WhatsApp.
                </div>
              ) : (
                (waChats || []).slice(0, 8).map((chat, idx) => (
                  <div key={chat._id || chat.id || idx} className="ia-studio-channel-row">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                        {chat.senderName || chat.name || chat.senderPhone || chat.phone || 'Contacto WhatsApp'}
                      </div>
                      <div
                        style={{
                          fontSize: '0.77rem',
                          color: '#64748b',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          maxWidth: '460px'
                        }}
                      >
                        {chat.lastMessage || chat.summary || 'Conversación activa con IA Condo'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ia-studio-btn-secondary"
                      style={{ padding: '0.35rem 0.7rem', fontSize: '0.75rem' }}
                      onClick={() => onNavigatePanelTab?.('chats')}
                    >
                      Ver chat →
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: VER EL PROMPT COMPLETO */}
      {promptModalOpen && (
        <div className="ia-studio-modal-backdrop" onClick={() => setPromptModalOpen(false)}>
          <div className="ia-studio-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ia-studio-modal-head">
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
                  👁️ Prompt completo — {agentForm.shortName || agentForm.name}
                </h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.12rem' }}>
                  Vista consolidada de identidad, tono, instrucciones, límites y skills activas.
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button
                  type="button"
                  className="ia-studio-btn-secondary"
                  style={{ padding: '0.4rem 0.75rem', fontSize: '0.76rem' }}
                  onClick={() => {
                    try {
                      navigator.clipboard?.writeText(compiledFullPrompt);
                      showToast?.('📋 Prompt completo copiado al portapapeles');
                    } catch {}
                  }}
                >
                  📋 Copiar
                </button>
                <button
                  type="button"
                  className="ia-studio-btn-secondary"
                  style={{ padding: '0.4rem 0.68rem', fontSize: '0.8rem' }}
                  onClick={() => setPromptModalOpen(false)}
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="ia-studio-modal-body">
              <pre className="ia-studio-prompt-pre">{compiledFullPrompt}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
