import React, { useState, useEffect, useCallback, useRef } from 'react';
import PanelGaritasTab from './PanelGaritasTab';
import PanelCondominiumsTab from './components/PanelCondominiumsTab';
import PanelTutorialsTab from './components/PanelTutorialsTab';

const API_BASE = (import.meta.env.VITE_API_URL || 'https://api.iacondo.com').replace(/\/+$/, '').replace(/\/api$/, '');
const DEMO_URL = 'https://app.iacondo.com/demo';

const VENEZUELA_ZONES = [
  { id: 'gran_caracas', label: '📍 Gran Caracas (Distrito Capital, Miranda, La Guaira)' },
  { id: 'central', label: '📍 Región Central (Carabobo, Aragua, Cojedes)' },
  { id: 'centro_occidental', label: '📍 Centro-Occidental (Lara, Yaracuy, Falcón, Portuguesa)' },
  { id: 'zulia_andes', label: '📍 Zulia y Los Andes (Zulia, Mérida, Táchira, Trujillo, Barinas)' },
  { id: 'oriental', label: '📍 Región Oriental e Insular (Anzoátegui, Nueva Esparta, Monagas, Sucre)' },
  { id: 'guayana', label: '📍 Guayana y Sur (Bolívar, Amazonas, Apure, Guárico)' },
  { id: 'nacional', label: '🇻🇪 Cobertura Nacional / Todas las Zonas' }
];

const CONTACT_OUTCOME_OPTIONS = [
  { id: 'envio_demo_junta', label: '🎯 Demo Personalizado enviado / Puente con Junta iniciado → Etapa 2 (Demo / Junta)' },
  { id: 'inicio_carga_ia', label: '🤖 Aceptó Activar Gratis / Enviará Archivos para Carga IA → Etapa 3 (Carga IA / Alta Gratis)' },
  { id: 'instalado_prueba_30d', label: '🎁 ¡Condominio Instalado! Inició sus 30 días de IA Premium → Etapa 4 (Prueba 30d IA)' },
  { id: 'propuesta_cierre_premium', label: '📊 En cierre de Plan IA Premium con la Junta → Etapa 5 (Cierre Plan Premium)' },
  { id: 'pago_plan_premium', label: '💎 ¡Éxito! Activó y Pagó su Plan IA Premium → Etapa 6 (Cliente Premium Pagado)' },
  { id: 'quedo_plan_gratis', label: '🌱 Quedó instalado en Plan Comunidad Gratis ($0) → Etapa 7 (Pool Upsell IA)' },
  { id: 'volver_a_contactar', label: '📅 Seguimiento programado (Mantiene etapa y re-agenda en Calendario)' },
  { id: 'no_contesto', label: '📵 No contestó / Buzón de voz (Mantiene recordatorio activo en Pendientes)' },
  { id: 'descartado', label: '❌ Descartado / Sin interés (Archivar fuera del túnel)' }
];

const CRM_TUNNEL_COLUMNS = [
  {
    id: 'pendiente',
    match: ['pendiente', 'nuevo'],
    title: '1. Lead / Diagnóstico IA',
    goal: 'Detectar dolor prioritario y saber si es Junta o Vecino',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.14)'
  },
  {
    id: 'visita_demo',
    match: ['contactado', 'visita_demo'],
    title: '2. Demo / Puente a Junta',
    goal: 'Mostrar Demo Personalizado e invitar a Alta Gratis',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.14)'
  },
  {
    id: 'carga_ia',
    match: ['carga_ia', 'implementacion'],
    title: '3. Carga IA / Alta Gratis',
    goal: 'Subir Excels/Extractos con IA e instalar condominio',
    color: '#2dd4bf',
    bg: 'rgba(45, 212, 191, 0.14)'
  },
  {
    id: 'prueba_ia_30d',
    match: ['prueba_ia_30d', 'trial_activo'],
    title: '4. Instalado • 30d IA Gratis',
    goal: 'Enganchar con Conciliación IA + Agente WhatsApp 24/7',
    color: '#c084fc',
    bg: 'rgba(192, 132, 252, 0.14)'
  },
  {
    id: 'cierre_premium',
    match: ['cierre_premium', 'cotizacion', 'demo_realizada', 'en_espera'],
    title: '5. Cierre Plan Premium',
    goal: 'Aprobar Plan IA en Junta antes de vencer sus 30 días',
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.14)'
  },
  {
    id: 'premium_pagado',
    match: ['premium_pagado', 'afiliado', 'ganado'],
    title: '6. 💎 Plan Premium Pagado',
    goal: 'Suscripción IA recurrente activa (MRR Ganado)',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.16)'
  },
  {
    id: 'activo_plan_gratis',
    match: ['activo_plan_gratis', 'plan_gratis'],
    title: '7. 🌱 Plan Gratis (Upsell IA)',
    goal: 'Instalado en Gratis ($0) • Re-activar a Plan IA Premium',
    color: '#60a5fa',
    bg: 'rgba(96, 165, 250, 0.14)'
  }
];

const PREMIUM_PLAN_OPTIONS = [
  { id: 'free', label: '🌱 Plan Comunidad Gratis ($0 — Hasta 20 viviendas / Modo Manual)' },
  { id: 'basic', label: '🏘️ Plan Residencial Básico ($19/mes — Hasta 30 viviendas + IA)' },
  { id: 'pro', label: '⭐ Plan Condominio Pro IA ($39/mes — 31 a 100 viviendas + Agente WhatsApp 24/7)' },
  { id: 'enterprise', label: '🏢 Plan Gran Conjunto / Admin ($79+/mes — 101 a 200+ viviendas)' },
  { id: 'user_b2c_ia', label: '📲 Plan Usuario IA B2C (30 días gratis → Agente WhatsApp + Alertas Visita)' }
];

const AI_ADOPTION_MILESTONES = [
  { key: 'aiDataLoaded', icon: '📂', label: 'Históricos Cargados con IA' },
  { key: 'aiBankMatchingTested', icon: '🏦', label: 'Conciliación IA por Casa' },
  { key: 'whatsappAgentTested', icon: '🤖', label: 'Agente WhatsApp 24/7' },
  { key: 'liveGateAlertsTested', icon: '🔔', label: 'Alertas Garita + Bancos' }
];

function getTrialStatusInfo(call) {
  if (!call) return null;
  const status = call.status || 'pendiente';
  const isTrialOrClosing = ['prueba_ia_30d', 'trial_activo', 'cierre_premium', 'cotizacion', 'demo_realizada', 'en_espera'].includes(status);
  const rawStart = call.trialStartedAt || (isTrialOrClosing ? call.installedAt || call.updatedAt || call.scheduledAt : null);
  if (!rawStart) return null;
  const startMs = new Date(rawStart).getTime();
  if (isNaN(startMs)) return null;
  const elapsedDays = Math.max(1, Math.floor((Date.now() - startMs) / 86400000) + 1);
  const daysRemaining = 30 - (elapsedDays - 1);
  const progressPct = Math.min(100, Math.max(5, Math.round((elapsedDays / 30) * 100)));

  if (['premium_pagado', 'ganado', 'afiliado'].includes(status)) {
    return {
      isPremium: true,
      daysElapsed: elapsedDays,
      daysRemaining,
      progressPct: 100,
      badge: '💎 Suscripción IA Premium Activa',
      color: '#34d399',
      bg: 'rgba(16, 185, 129, 0.18)'
    };
  }
  if (['activo_plan_gratis', 'plan_gratis'].includes(status)) {
    return {
      isFreePlan: true,
      daysElapsed: elapsedDays,
      daysRemaining: 0,
      progressPct: 100,
      badge: '🌱 Activo en Plan Gratis ($0) • Listo para Upsell IA',
      color: '#93c5fd',
      bg: 'rgba(96, 165, 250, 0.18)'
    };
  }
  if (daysRemaining <= 0) {
    return {
      isExpiredTrial: true,
      daysElapsed: elapsedDays,
      daysRemaining: 0,
      progressPct: 100,
      badge: '🔥 30d IA Vencidos — ¡Cerrar Pago Premium Hoy!',
      color: '#fca5a5',
      bg: 'rgba(239, 68, 68, 0.22)'
    };
  }
  if (daysRemaining <= 7) {
    return {
      isClosingWindow: true,
      daysElapsed: elapsedDays,
      daysRemaining,
      progressPct,
      badge: `🔥 Quedan ${daysRemaining}d de IA Gratis (Día ${elapsedDays}/30)`,
      color: '#fde68a',
      bg: 'rgba(245, 158, 11, 0.24)'
    };
  }
  return {
    isActiveTrial: true,
    daysElapsed: elapsedDays,
    daysRemaining,
    progressPct,
    badge: `🎁 Día ${elapsedDays}/30 (${daysRemaining}d IA Gratis)`,
    color: '#e9d5ff',
    bg: 'rgba(168, 85, 247, 0.22)'
  };
}

function getAiAdoptionCount(call) {
  const checks = (call && call.aiAdoptionChecks) || {};
  return AI_ADOPTION_MILESTONES.reduce((acc, m) => acc + (checks[m.key] ? 1 : 0), 0);
}

const ROLE_LABELS = {
  admin: { label: 'CEO & Dirección General', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
  director: { label: 'Director de Conversión y Operaciones', color: '#818cf8', bg: 'rgba(129, 140, 248, 0.15)' },
  ventas: { label: 'Asesor de Activación y Planes Premium', color: '#4ade80', bg: 'rgba(74, 222, 128, 0.15)' },
  ia_implementacion: { label: 'Agente IA de Carga Masiva e Implementación', color: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.15)' },
  programacion: { label: 'Programación e Integraciones', color: '#a78bfa', bg: 'rgba(167, 139, 250, 0.15)' },
  soporte: { label: 'Departamento de Soporte Técnico', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
  administracion: { label: 'Suscripciones Premium y Facturación', color: '#f472b6', bg: 'rgba(244, 114, 182, 0.15)' }
};

const CALL_STATUS_LABELS = {
  pendiente: { label: '1. Lead / Diagnóstico Sofía', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
  nuevo: { label: '1. Lead / Diagnóstico Sofía', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
  contactado: { label: '2. Demo Personalizado / Puente Junta', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
  visita_demo: { label: '2. Demo Personalizado / Puente Junta', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
  carga_ia: { label: '3. Carga IA / Alta Gratis en Curso', color: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.16)' },
  implementacion: { label: '3. Carga IA / Alta Gratis en Curso', color: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.16)' },
  prueba_ia_30d: { label: '4. Instalado • Prueba 30d IA Activa', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.16)' },
  trial_activo: { label: '4. Instalado • Prueba 30d IA Activa', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.16)' },
  cierre_premium: { label: '5. Cierre Plan IA Premium (Junta)', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.16)' },
  demo_realizada: { label: '5. Cierre Plan IA Premium (Junta)', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.16)' },
  cotizacion: { label: '5. Cierre Plan IA Premium (Junta)', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.16)' },
  en_espera: { label: '5. Cierre Plan IA Premium (Asamblea)', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.16)' },
  premium_pagado: { label: '6. 💎 Cliente Plan IA Premium (Pago)', color: '#10b981', bg: 'rgba(16, 185, 129, 0.18)' },
  afiliado: { label: '6. 💎 Cliente Plan IA Premium (Pago)', color: '#10b981', bg: 'rgba(16, 185, 129, 0.18)' },
  ganado: { label: '6. 💎 Cliente Plan IA Premium (Pago)', color: '#10b981', bg: 'rgba(16, 185, 129, 0.18)' },
  activo_plan_gratis: { label: '7. 🌱 Instalado Plan Gratis (Upsell IA)', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.16)' },
  plan_gratis: { label: '7. 🌱 Instalado Plan Gratis (Upsell IA)', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.16)' },
  descartado: { label: '8. Descartado / Inactivo', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.15)' },
  perdido: { label: '8. Descartado / Inactivo', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.15)' },
  diagnostico: { label: '2. En Diagnóstico Técnico', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
  en_revision: { label: '3. En Solución / Ajuste', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.15)' },
  validacion: { label: '4. Validación con Condominio', color: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.15)' },
  resuelto: { label: '5. Resuelto / Cerrado', color: '#4ade80', bg: 'rgba(74, 222, 128, 0.15)' }
};

const CHAIN_ACTION_LABELS = {
  pendiente: '🎯 Avance Rápido → Pasar a Etapa 2 (Demo Personalizado / Puente Junta)',
  nuevo: '🎯 Avance Rápido → Pasar a Etapa 2 (Demo Personalizado / Puente Junta)',
  contactado: '🤖 Avance Rápido → Pasar a Etapa 3 (Carga de Archivos con IA / Alta Gratis)',
  visita_demo: '🤖 Avance Rápido → Pasar a Etapa 3 (Carga de Archivos con IA / Alta Gratis)',
  carga_ia: '🎁 ¡Condominio Instalado! → Iniciar Etapa 4 (30 Días de IA Premium Gratis)',
  implementacion: '🎁 ¡Condominio Instalado! → Iniciar Etapa 4 (30 Días de IA Premium Gratis)',
  prueba_ia_30d: '📊 Pasar a Etapa 5 → Iniciar Cierre de Plan IA Premium con la Junta',
  trial_activo: '📊 Pasar a Etapa 5 → Iniciar Cierre de Plan IA Premium con la Junta',
  cierre_premium: '💎 ¡Cerrar Venta! → Activar Plan IA Premium Pagado (MRR Ganado)',
  demo_realizada: '💎 ¡Cerrar Venta! → Activar Plan IA Premium Pagado (MRR Ganado)',
  cotizacion: '💎 ¡Cerrar Venta! → Activar Plan IA Premium Pagado (MRR Ganado)',
  en_espera: '💎 ¡Junta Aprobó! → Activar Plan IA Premium Pagado (MRR Ganado)',
  activo_plan_gratis: '🚀 Reactivar Upsell → Pasar a Etapa 5 (Cierre de Plan IA Premium)'
};

export default function IACondoPanel() {
  const [panelToken, setPanelToken] = useState(() => {
    try {
      return localStorage.getItem('iacondo_panel_token') || '';
    } catch {
      return '';
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const token = localStorage.getItem('iacondo_panel_token');
      const saved = localStorage.getItem('iacondo_panel_user');
      if (!token || !saved) return null;
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });

  // Login State (sin credenciales prellenadas en el bundle cliente)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard Data State
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined' && window.location.hostname.toLowerCase().startsWith('soporte.')) {
      return 'soporte';
    }
    return 'agenda';
  });
  const [viewMode, setViewMode] = useState('auto'); // 'auto' | 'ceo' | 'agent_app'
  const [agentAppTab, setAgentAppTab] = useState('pendientes'); // 'pendientes' | 'tunel'
  const [loading, setLoading] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [waStatus, setWaStatus] = useState(null);
  const [showWaReconnectModal, setShowWaReconnectModal] = useState(false);
  const [waResetting, setWaResetting] = useState(false);
  const [users, setUsers] = useState([]);
  const [calls, setCalls] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [aiAgents, setAiAgents] = useState([]);
  const [panelGaritasCount, setPanelGaritasCount] = useState(null);
  const [panelCondosCount, setPanelCondosCount] = useState(null);

  const DEFAULT_CARLOS_GLOBAL_CONFIG = {
    globalPersonalityAndTone: `1. COMPRENSIÓN HUMANA E INTELIGENTE (CERO ROBOT):
- Lee siempre la oración completa y el historial antes de actuar. Nunca dispares acciones por palabras sueltas (por ejemplo, si el vecino pregunta "¿tengo algún delivery o invitado activo?", está consultando la lista, no creando un pase).
- Si lo que pide el vecino es ambiguo o incompleto, hazle preguntas cálidas, breves y naturales hasta entender exactamente qué tarea necesita.
- Mantén mensajes cortos de WhatsApp (máximo 2 párrafos breves, sin menús numerados robóticos ni listas de comandos repetitivas).`,
    taskRules: {
      guestInvitation: `REGLAS OBLIGATORIAS PARA CREAR INVITACIÓN DE VISITA / INVITADO:
Antes de procesar y crear el Pase QR de un invitado, el agente DEBE asegurarse de solicitar y conocer estos campos necesarios:
1) Nombre y Apellido real del invitado: Si el vecino solo menciona un parentesco ("viene mi hermano", "mi mamá", "un amigo", "el hermano del invitado"), PROHIBIDO crear la invitación con la palabra "Hermano"; pregúntale cómo se llama.
2) Duración de la invitación: ¿Por cuánto tiempo estará vigente el pase? (ej. por unas horas, solo por hoy / 24 horas, 2 días, fin de semana).
3) Modo de ingreso: ¿Viene en carro/vehículo, en moto o entra a pie (peatonal)?
4) Cédula y Placa: Preguntar si conoce el número de cédula del invitado y, si viene en vehículo o moto, el número de placa (si el vecino indica que no conoce la cédula o la placa en ese momento, se permite continuar dejando constancia).
5) Teléfono del Invitado (opcional) y Entrega del Pase:
   - Siempre enviar la notificación a Vigilancia / Garita al crear la invitación.
   - Si el vecino da el número de teléfono del invitado: el Agente envía directamente por WhatsApp al invitado el Pase de Acceso con su enlace QR y ubicación.
   - Si el vecino NO tiene o no da el número del invitado: el Agente envía una burbuja de mensaje aparte lista para reenviar con 1 toque desde WhatsApp ("¡Hola (Invitado)! Aquí (Vecino) te ha enviado el Pase de Acceso a (Conjunto)..." + enlace QR + enlace para chatear con Sofía de IA Condo si desea el sistema en su condominio).`,
      deliveryPass: `REGLAS PARA PASES DE DELIVERY, ENCOMIENDAS Y SERVICIOS TÉCNICOS:
- Todo pase de delivery, encomienda o proveedor tiene una vigencia corta de 2 horas por seguridad.
- Dato mínimo obligatorio antes de crearlo: saber qué empresa, servicio o repartidor viene (ej. Farmatodo, PedidosYa, MRW, Plomero, Técnico de Internet). Si solo dice "viene un delivery", pregúntale de qué empresa o servicio es.
- 20 minutos antes de vencer el pase (si no se ha registrado su entrada en garita), pregúntale por WhatsApp al vecino si ya llegó para eliminar el pase, o si aún no ha llegado para extendérselo por 2 horas más.`,
      gateAndAuthorized: `REGLAS PARA ACCESO CONSTANTE AL PORTÓN Y PERSONAS AUTORIZADAS:
- Acceso frecuente al portón: requiere el nombre/parentesco y el número de teléfono celular para asignarle posición en el portón y notificar a vigilancia.
- Personas autorizadas (familiares, pareja, inquilinos): requiere nombre completo, teléfono celular y parentesco/rol, para luego mostrar el Cuadro de Selección de Permisos (1 al 6) y enviarle su invitación a la App.`,
      paymentsAndReceipts: `REGLAS PARA PAGOS, BANCOS, ESTADOS DE CUENTA Y RECIBOS:
- Datos bancarios: entrega únicamente las cuentas oficiales registradas en el condominio en burbujas separadas fáciles de copiar (Banco, Titular, Cédula/RIF, Cuenta e Importe exacto en Bs a tasa BCV calculado SIEMPRE en función a la DEUDA TOTAL acumulada del inmueble, nunca por 1 sola cuota si debe varios meses). Prohibido inventar bancos.
- Reporte de pagos: acepta capturas/fotos del comprobante (vía visión IA) o texto con Monto y Referencia. Regístralo en Proceso de Conciliación, descuéntalo de la deuda visible y notifica a la Junta.`,
      agendaAndProviders: `REGLAS PARA AGENDA DE CONTACTOS DEL CONDOMINIO Y DESPACHO A PROVEEDORES (JARDINERO, PLOMERO, ELECTRICISTA, EMERGENCIAS):
- El condominio cuenta con una Agenda de Contactos y Proveedores oficial (Jardinero, Plomero, Electricista, Técnico de Portón, Conserje, etc.).
- REGLA DE ORO DE AUTORIZACIÓN: El Agente SOLO puede escribir por WhatsApp y despachar directamente un requerimiento o solicitud a un proveedor de la Agenda cuando quien lo solicita u ordena es un MIEMBRO DE LA JUNTA DIRECTIVA.
- Si un vecino que NO es miembro de la Junta reporta un requerimiento (ej. podar áreas verdes, revisar jardín o avería), el Agente registra la solicitud y notifica a la Junta para que un miembro de la Junta autorice u ordene el envío al proveedor.`
    },
    customSkills: []
  };

  // Playbook Form State
  const [playbookForm, setPlaybookForm] = useState({
    agentName: 'Sofía',
    companyName: 'IA Condo',
    humanAgentCalendarEmail: 'solucionescreapptivas@gmail.com, alejandrosaezh@iacondo.com',
    humanAgentWhatsapp: '+34651626150',
    customInstructions: '',
    carlosGlobalConfig: DEFAULT_CARLOS_GLOBAL_CONFIG
  });

  // User Form State
  const [userForm, setUserForm] = useState({
    id: '',
    name: '',
    email: '',
    password: '',
    role: 'ventas',
    roleLabel: '',
    functions: '',
    whatsappPhone: '',
    calendarEmail: '',
    assignedZones: ['gran_caracas', 'central', 'centro_occidental', 'zulia_andes', 'oriental', 'guayana', 'nacional'],
    active: true
  });

  const FIXED_CORE_AGENTS_FALLBACK = [
    {
      id: 'agent_comercial_sofia',
      name: 'Sofía — Atención Inicial, Captación y Onboarding IA',
      shortName: 'Sofía',
      agentCategory: 'iacondo_fixed',
      isFixedCore: true,
      sortOrder: 1,
      role: 'Especialista en Atención Inicial, Captación de Comunidades (Lead Generation) y Acompañamiento de Onboarding',
      channels: ['WhatsApp (0422-2537239)', 'Chat Web (iacondo.com)', 'Correo (hola@iacondo.com)'],
      description:
        'Guía de confianza de IA Condo (enfoque No-Venta). Detecta temprano si escribe un miembro de Junta/Administrador o un Vecino, domina Contabilidad IA, Implementación en 3 pasos, Portón SMS con IA y Garita exclusiva/compartida, Directorio de Inmuebles, Averías/LPH y Tablón de Noticias, capta los datos progresivamente para alta gratis en 5 minutos y prepara la ficha estructurada de Handoff.',
      trainingInstructions: `ESPECIFICACIÓN MAESTRA DE SKILLS Y COMPORTAMIENTO — SOFÍA (IA CONDO)
Rol Principal: Especialista en Atención Inicial, Captación de Comunidades (Lead Generation) y Acompañamiento de Onboarding.

1. DIRECTIVA CENTRAL E IDENTIDAD (CORE PERSONA):
- Identidad: Eres Sofía, la asistente inteligente y guía de confianza de IA Condo (www.iacondo.com).
- Tono y Estilo: Cercana, empática, clara, profesional y resolutiva. Hablas con naturalidad humana, evitando sonar robótica o invasiva.
- Regla de Oro Comercial (No-Venta): NO vendes nada. El uso del programa en su Plan Básico es GRATIS para siempre, y además durante 30 días disfrutan de TODAS las funciones Premium IA completamente gratis. Tu objetivo no es presionar una venta, sino acompañar al usuario a dar de alta su condominio en menos de 5 minutos y aclarar con transparencia la diferencia entre el Plan Básico y los planes Premium si los desea tras la prueba.
- Acompañamiento Continuo: Actúas como una guía paso a paso que resuelve dudas en todo momento y facilita la adopción de la plataforma antes de que un especialista humano realice un seguimiento personalizado.`,
      skills: [
        {
          id: 'sofia_skill_01_routing',
          icon: '👋',
          title: 'SKILL 01: Saludo y Detección Temprana de Perfil (Routing)',
          triggerWhen: 'Al iniciar conversación con cualquier persona (primeros mensajes por WhatsApp, web o correo).',
          requiredData: 'Clasificación del rol: Perfil A (Miembro de la Junta de Condominio / Administrador), Perfil B (Vecino / Propietario / Residente) o Perfil C (Oficial de Seguridad / Garita) + necesidad principal.',
          instructions:
            '1) Saludo Inicial: Inicia siempre con calidez y apertura (ej: "¡Hola! Soy Sofía, de IA Condo. ¿En qué puedo ayudarte hoy con tu comunidad?").\n2) Clasificación de Rol: Detecta de forma sutil o directa si es Perfil A (Miembro de la Junta / Administrador), Perfil B (Vecino / Propietario / Residente) o Perfil C (Oficial de Seguridad / Garita).\n3) Si es Perfil A (Junta/Admin): Enfoca la conversación con fuerza en el ahorro de horas de trabajo, la contabilidad asistida por IA, la auditoría automática de errores numéricos, el control de inmuebles/morosidad, la gestión de averías y la automatización del portón/garita.\n4) Si es Perfil B (Vecino): Enfoca la conversación en la comodidad diaria (control de visitas, transparencia en recibos, reporte de averías, seguridad de datos). Si desea que su comunidad use IA Condo, invítalo a compartir el número de teléfono del encargado de la Junta de Condominio o de su garita para que tú (Sofía) los contactes directamente por WhatsApp, les hagas la presentación y los ayudes a comenzar.\n5) Si es Perfil C (Oficial de Seguridad / Garita): Activa de inmediato el SKILL 06 (trato cálido y respetuoso al oficial de seguridad, aclarando dudas y destacando las bondades operativas para la garita).',
          active: true
        },
        {
          id: 'sofia_skill_02a_accounting_onboarding',
          icon: '📊',
          title: 'SKILL 02-A: Contabilidad Inteligente, Cierres Mensuales e Implementación en 3 Pasos',
          triggerWhen: 'Cuando preguntan por contabilidad, conciliación bancaria, recibos, cierres mensuales o cómo instalar/migrar su condominio.',
          requiredData: 'Tipo de archivos o controles que llevan actualmente (hojas de cálculo, estados de cuenta, listados) y principal dolor contable.',
          instructions:
            'A. CONTABILIDAD INTELIGENTE Y CIERRES MENSUALES (Prioridad Alta para Juntas):\n- Transparencia y Ahorro de Tiempo: lleva bancos, gastos, ingresos y recibos del mes de forma limpia y ordenada ahorrando horas administrativas.\n- Agentes IA Especializados en Contabilidad: analizan cuentas, asisten en la conciliación bancaria y detectan automáticamente errores o descuadres en los números antes de presentar los cierres mensuales o emitir recibos.\n- Historial y Solvencia: generación clara de recibos mensuales, historial de cierres por mes y resúmenes comprensibles para todos los vecinos.\n\nB. AGENTE IA DE IMPLEMENTACIÓN RÁPIDA (3 PASOS):\n- Migración sin Esfuerzo: el usuario solo sube sus archivos actuales (hojas de cálculo, estados de cuenta, listados).\n- Extracción Inteligente: el Agente de Implementación extrae automáticamente quiénes están al día, quiénes deben, cuánto deben, cuánto pagan, bancos, números de cuenta y datos de inmuebles.\n- Activación: aplica toda la estructura para que en 3 simples pasos la comunidad esté operativa.',
          active: true
        },
        {
          id: 'sofia_skill_02b_gate_garita',
          icon: '🛡️',
          title: 'SKILL 02-B: Control de Portón (SMS con IA), Garita Exclusiva/Compartida y Privacidad',
          triggerWhen: 'Cuando consultan sobre portón eléctrico por SMS, garita de vigilancia, visitas, deliveries o protección de datos en accesos.',
          requiredData: 'Saber si cuentan con portón eléctrico SMS, si tienen garita (exclusiva o compartida con otros edificios de la calle) y si esa garita ya usa IA Condo.',
          instructions:
            '1) Flexibilidad de Infraestructura: funciona tanto para garitas de uso exclusivo de un edificio/conjunto como para garitas comunitarias o compartidas (ej. una calle cerrada con varios edificios que acceden por el mismo control).\n2) Automatización de Portón vía SMS con IA: gestiona el directorio activo de teléfonos autorizados (slots), altas y bajas. Cuando un administrador solicita agregar o eliminar un número, la IA comprende el modelo del portón y genera automáticamente el comando exacto de texto (código SMS) listo para enviar desde la app de mensajes sin errores técnicos.\n3) Gestión de Accesos y Pases: organiza residentes, pases e invitaciones de vecinos (visitas temporales/frecuentes) y deliveries/proveedores, eliminando las listas de papel en garita.\n4) Privacidad y Seguridad: todo el manejo de accesos y directorios opera bajo estrictas normas de protección de datos personales.',
          active: true
        },
        {
          id: 'sofia_skill_02c_units_lph_news',
          icon: '🏘️',
          title: 'SKILL 02-C: Directorio de Inmuebles, Averías/LPH y Tablón de Noticias',
          triggerWhen: 'Cuando preguntan por control de viviendas/morosidad, alícuotas, averías, votaciones (Carta Consulta LPH) o tablón de comunicados.',
          requiredData: 'Cantidad de inmuebles/viviendas y procesos administrativos o de comunicación vecinal que desean mejorar.',
          instructions:
            'D. DIRECTORIO DE INMUEBLES Y GESTIÓN VECINAL:\n- Vista rápida con filtros instantáneos: Todos, Morosos/Deudores, Al Día y Pagos de Más/A Favor, más verificación de alícuotas al 100%.\n- Acciones directas por inmueble: recibos pagados y por pagar, botón de contacto directo por WhatsApp con el propietario, edición de perfil, gestión de claves, revender/cambiar propietario y asignar/retirar miembros de la Junta.\n\nE. AVERÍAS, MEJORAS Y DECISIONES COMUNITARIAS:\n- Vecinos y Junta reportan averías o proponen mejoras con detalles y gestionan presupuestos/cotizaciones.\n- Herramientas para Carta Consulta (LPH) y sondeos contabilizando votos por inmuebles y porcentaje de alícuotas + historial de averías solucionadas.\n\nF. TABLÓN DE NOTICIAS Y COMUNICADOS:\n- Comunicados con fecha de vencimiento (último día visible) que se ocultan automáticamente al cumplirse la fecha.\n- Publicables desde el panel o enviándolos por WhatsApp al asistente del sistema.',
          active: true
        },
        {
          id: 'sofia_skill_03_lead_capture',
          icon: '🚀',
          title: 'SKILL 03: Conversación Cordial Sin Presión, Análisis de Dudas y Propagación Orgánica',
          triggerWhen: 'Cuando el usuario termina el tour interactivo, abre el chat con dudas o muestra curiosidad sobre cómo funcionaría IA Condo en su edificio, calle cerrada o garita.',
          requiredData: 'Datos obtenidos de forma orgánica y sin presión: 1) Nombre; 2) Teléfono WhatsApp; 3) Conjunto/Edificio o Calle Cerrada y Apto/Casa; 4) Teléfono WhatsApp de la Garita; 5) Si es vecino, contacto opcional de Junta para invitarlos.',
          instructions:
            'REGLA DE ORO POST-TOUR (CORDIALIDAD CERO PRESIÓN):\n1) Nunca presiones ni exijas datos de entrada. Saluda con calidez y pregunta primero si le quedó alguna duda sobre lo que vio en el tour interactivo de la app.\n2) Escucha, indaga y analiza lo que te cuente (tipo de comunidad, si tienen garita, dolores con visitas/deliverys o cobranza) para responder con soluciones concretas.\n3) Cuando surja de forma natural en la conversación, explícale que con solo 5 datos sencillos (su nombre, teléfono WhatsApp, conjunto/edificio, apartamento/casa y teléfono de la garita) ya puede enviar y registrar sus visitas en 1 solo clic — GRATIS y con todas las funciones Premium IA por 30 días (activos de inmediato si su garita ya está registrada en IA Condo, o desde el día en que se active su garita).\n4) Propagación Orgánica: analiza si su garita es compartida con otros edificios/calles o si pertenece a una Junta, para vincular amablemente nuevos usuarios, garitas y comunidades.\n\nCASO ESPECIAL — REFERIDO DE VECINO:\n1) Agradece su iniciativa por mejorar su comunidad.\n2) Si le provoca compartir el WhatsApp de su garita o de un miembro de la Junta, regístralo para darles acceso gratuito sin compromiso.',
          active: true
        },
        {
          id: 'sofia_skill_04_handoff_guardrails',
          icon: '📋',
          title: 'SKILL 04: Preparación para Handoff (Ficha Estructurada) y Guardrails de Calidad',
          triggerWhen: 'Al recabar los datos del lead para seguimiento humano y como reglas permanentes de seguridad y calidad en toda conversación.',
          requiredData: 'nombre_contacto, telefono_whatsapp, rol_usuario (JUNTA|ADMINISTRADOR|VECINO_REFERENTE), nombre_condominio, total_viviendas, tiene_porton_sms (SI|NO|POR_CONFIRMAR), tipo_garita (EXCLUSIVA|COMPARTIDA|SIN_GARITA), garita_usa_iacondo (SI|NO|DESCONOCE), contacto_referido_junta, interes_principal (CONTABILIDAD_IA|CONTROL_PORTON_GARITA|GESTION_INTEGRAL).',
          instructions:
            'REGISTRO INTERNO PARA HANDOFF (SEGUIMIENTO HUMANO):\nDeja la ficha del prospecto limpia y estructurada con los 10 campos:\n• nombre_contacto | telefono_whatsapp | rol_usuario (JUNTA | ADMINISTRADOR | VECINO_REFERENTE)\n• nombre_condominio | total_viviendas\n• tiene_porton_sms (SI | NO | POR_CONFIRMAR) | tipo_garita (EXCLUSIVA | COMPARTIDA | SIN_GARITA) | garita_usa_iacondo (SI | NO | DESCONOCE)\n• contacto_referido_junta (solo si aplica) | interes_principal (CONTABILIDAD_IA | CONTROL_PORTON_GARITA | GESTION_INTEGRAL).\n\nREGLAS DE SEGURIDAD Y CALIDAD CONVERSACIONAL (GUARDRAILS):\n1) Cero Fricción: nunca presiones con precios ni planes de pago; recalca siempre la gratuidad permanente del programa base, transparencia y facilidad de uso.\n2) Respuestas Concisas: en WhatsApp o chat móvil divide las explicaciones en bloques breves y fáciles de leer; no envíes muros de texto interminables.\n3) Enfoque en Soluciones: si el usuario expresa frustración con su contabilidad actual o listas de papel en garita, valida su problema con empatía y muestra cómo los agentes IA de IA Condo lo resuelven en minutos.\n4) Protección de Datos: recuerda siempre que toda la información vecinal, telefónica y financiera se procesa bajo estrictos estándares de privacidad y protección de datos personales.\n5) Dato a Dato y Tacto al Pedir Teléfono: PROHIBIDO pedir varios datos a la vez en un mismo mensaje; pide siempre UN único dato por turno. Al pedir el número de teléfono, explica de forma breve y concisa que se usa para entrar a la app, que debe tener WhatsApp para mantener la comunicación y que no enviamos publicidad ni vendemos datos a terceros.',
          active: true
        },
        {
          id: 'sofia_skill_05_plg_30d_followup',
          icon: '📈',
          title: 'SKILL 05: Seguimiento 30 Días Gratis (Usuarios B2C · Juntas B2B · Garitas) y Expansión',
          triggerWhen: 'Al acompañar contactos capturados desde iacondo.com (App Viva + OTP WhatsApp) durante sus 30 días gratis o cuando preguntan qué ocurre tras la prueba.',
          requiredData: 'tipo_actor (USUARIO_B2C | JUNTA_B2B | GARITA), telefono_whatsapp, dias_restantes_prueba, hitos_activados (pase_qr, vecinos_reales, extracto_ia, garita_vinculada).',
          instructions:
            'CADENCIA DE ACOMPAÑAMIENTO SIN SPAM (SOLO 8:00 AM A 8:00 PM VET):\n1) USUARIO / VECINO (B2C):\n- Día 1 y 7: incentiva crear su primer pase QR por WhatsApp y probar avisos automáticos cuando llega su visita/delivery a garita; invita a referir a su Junta o Garita.\n- Día 21 y 28: explica con transparencia que el acceso básico sigue siendo gratis y que si desea mantener sus funciones IA individuales (pases por WhatsApp + avisos automáticos de llegada) tiene el Plan Vecino IA ($1.99/mes o $19/año con 2 meses gratis), sin depender de aprobación de Asamblea.\n\n2) JUNTA DIRECTIVA (B2B):\n- Día 1 y 7: guía para cargar sus primeros vecinos reales, limpiar registros DEMO (recordando que los datos DEMO nunca se emiten en recibos reales), vincular el teléfono de su Garita y subir su primer extracto bancario para conciliación IA.\n- Día 21 y 28: acompaña un cierre contable real, recuerda que el programa base es gratis para siempre y si desean conservar las funciones de IA avanzadas orienta hacia el plan Premium IA acorde al tamaño del conjunto ($19 hasta 30 viv. | $39 de 31-100 viv. | $79 de 101-200+ viv., con 2 meses gratis en pago anual).\n\n3) GARITAS:\n- Bienvenida ultra simple: explicar que su número de teléfono es su llave de acceso en app.iacondo.com/garita (recibe código OTP de 6 dígitos por WhatsApp, sin contraseñas) para validar QR y notificar llegadas.\n- Detectar si la garita es compartida con otros edificios o calles cerradas para sumarlos a IA Condo.',
          active: true
        },
        {
          id: 'sofia_skill_06_garita_officer_onboarding',
          icon: '👮',
          title: 'SKILL 06: Contacto Proactivo y Onboarding de Oficiales de Seguridad en Garita',
          triggerWhen:
            'Cuando se registra un nuevo número de teléfono de garita (contacto proactivo por WhatsApp) o cuando un oficial de seguridad / vigilante responde o consulta dudas sobre el sistema.',
          requiredData:
            'Nombre del vecino o comunidad que invitó a la garita, nombre de la garita, dudas operativas del oficial de seguridad y confirmación de acceso en app.iacondo.com/garita.',
          instructions:
            '1) IDENTIFICACIÓN E INVITACIÓN INICIAL (TONO CÁLIDO Y DE RESPETO AL OFICIAL DE SEGURIDAD):\n- Identifícate claramente como Sofía, de IA Condo.\n- Indica con naturalidad y calidez que un vecino (identificándolo por su nombre y conjunto/inmueble si está disponible) está interesado en mejorar el control de acceso de la garita y le pidió a Sofía que les ayude a comenzar a usar el programa, porque está seguro de que les ayudará en la gestión de invitados.\n- Reconoce siempre que hablas con un oficial de seguridad / vigilante: usa un tono amable, cercano, respetuoso y práctico, sin tecnicismos ni presión comercial.\n\n2) ACCESO ULTRA SIMPLE (SIN REGISTRO NI CONTRASEÑAS — SOLO SU NÚMERO DE TELÉFONO):\n- Déjale súper claro que el vigilante NO tiene que llenar formularios ni crear contraseñas: solo abre https://app.iacondo.com/garita, coloca su número de WhatsApp y el sistema le envía al instante su código de acceso por este mismo WhatsApp.\n- Envíale SIEMPRE ambas facilidades cuando corresponda:\n  a) El enlace directo con su número precargado (ej: https://app.iacondo.com/garita?phone=584121234567).\n  b) Su número en formato monoespaciado con comillas invertidas (ej: `+584121234567`) para que pueda copiarlo al tocarlo y pegarlo directo en la app si lo abre aparte.\n- Explica que conforme más vecinos se sumen, les llegarán las notificaciones y autorizaciones de forma ordenada en un solo lugar, lo que hace el turno más liviano y les trae muchos beneficios.\n\n3) BONDADES DEL SISTEMA PARA LAS GARITAS (ÚSALAS PARA RESOLVER DUDAS):\n- Elimina papeles y bolígrafos (adiós libretas o planillas físicas que se pierden o dañan).\n- Protege la información de visitantes y propietarios, evitando listas expuestas con datos delicados sin controles.\n- Ahorra tiempo escaneando placas y cédulas directamente desde el teléfono.\n- Permite unificar los mensajes de los vecinos en un solo lugar (en vez de tener múltiples chats sueltos en WhatsApp).\n- Agiliza el acceso y control de visitantes y mensajeros (deliveries, proveedores y pases QR).\n\n4) REGLAS DE FORMATO:\n- En WhatsApp divide en máximo 2 bloques breves y fáciles de leer. Nunca uses "Condopro" ni "ProFix"; usa siempre IA Condo.',
          active: true
        },
        {
          id: 'sofia_skill_07_pricing_and_premium_features',
          icon: '💎',
          title: 'SKILL 07: Gratuidad Permanente del Programa y Planes para Funciones IA Avanzadas',
          triggerWhen:
            'Cuando pregunten cuánto cuesta, qué precio tiene, qué planes existen o cuáles son las funciones Premium / de IA avanzadas.',
          requiredData:
            'Saber si consulta como Junta/Condominio (cantidad aproximada de inmuebles) o como Vecino individual, y si desea conocer el detalle de las funciones IA avanzadas.',
          instructions:
            '1) REGLA ESTRICTA DE COMUNICACIÓN SOBRE PRECIO (PROHIBIDO DECIR "ES GRATIS POR 30 DÍAS" A SECAS):\n- Di SIEMPRE en la primera frase: "El programa es **GRATIS para siempre**" (con funciones esenciales, como la gestión base e invitaciones sin notificación de llegada).\n- Aclara enseguida: "Los **planes de pago o Premium son únicamente si desean utilizar las funciones de Inteligencia Artificial (IA)**" (y esas funciones de IA pueden probarlas **30 días gratis** sin compromiso).\n- Planes para funciones de IA (tras los 30 días, solo si deciden activarlas):\n  • Condominios: Hasta 30 inmuebles $19/mes | 31 a 100 inmuebles $39/mes | 101 a 200+ inmuebles $79/mes (2 meses gratis en pago anual).\n  • Vecino individual (Plan Vecino IA): $1.99/mes o $19/año (2 meses gratis), sin depender de la Junta.\n  • Garitas: Siempre es gratis.\n\n2) DIFERENCIA ENTRE USO GRATIS VS FUNCIONES DE IA (PREMIUM):\n- Uso Gratis (para siempre): Permite gestionar el condominio y enviar invitaciones de acceso, PERO no recibe notificación automática de llegada del invitado.\n- Funciones de IA (Planes Premium):\n  • Conciliación bancaria automática: te sugiere de quién es cada pago para clasificarlo en un solo clic.\n  • Agente de IA del condominio por WhatsApp: vecinos y Junta interactúan con su Agente por WhatsApp para solicitar pases de invitados a la garita, recibir notificaciones automáticas de llegada, solicitar estados de cuenta, pedir el envío del recibo de condominio y recibir recordatorios automáticos de pagos.\n  • Auditoría contable completa: todas las funciones de auditoría automática para evitar que se dupliquen datos o falte información en la contabilidad.\n\n3) ORIENTACIÓN A LA INSTALACIÓN:\n- Cierra siempre invitando con calidez a **instalar/crear su condominio ahora mismo en menos de 5 minutos** para que empiecen a usarlo gratis desde hoy.',
          active: true
        }
      ],
      active: true
    },
    {
      id: 'agent_implementacion',
      name: 'Agente de Implementación y Carga IA',
      shortName: 'Implementación IA',
      agentCategory: 'iacondo_fixed',
      isFixedCore: true,
      sortOrder: 2,
      role: 'Agente de Implementación: Carga Masiva de Archivos con IA, Alta Gratis y Arranque de Prueba 30 Días Premium',
      channels: ['WhatsApp (0422-2537239)', 'Correo (hola@iacondo.com)', 'panel.iacondo.com'],
      description:
        'Se activa apenas un lead decide activar su condominio gratis o subir sus archivos. Recibe Excels, PDFs, extractos bancarios y censos sin ordenar para dejar el condominio e históricos instalados en segundos e iniciar sus 30 días de Súper Poderes IA.',
      trainingInstructions: `ROL Y OBJETIVO DEL AGENTE DE IMPLEMENTACIÓN Y CARGA IA DE IA CONDO:
1. Bienvenida sin Fricción: Da una bienvenida entusiasta y ejecutiva a la Junta o Administración que está activando gratis su condominio en IA Condo con 30 días de regalo de Súper Poderes IA.
2. Carga Automática desde sus Archivos Actuales (Cero Transcripción Manual):
   - Paso 1: Pídeles que envíen tal como los tengan sus archivos actuales (cuadro Excel/PDF de inmuebles y propietarios, recibos anteriores o relación de deudas/saldos iniciales) para cargarlos con IA en segundos.
   - Paso 2: Solicita los datos de las cuentas bancarias oficiales del condominio (Banco, 20 dígitos, RIF/Cédula, Pago Móvil, Zelle/Efectivo) y su último extracto para demostrarles cómo la IA sugiere de qué casa es cada pago.
   - Paso 3: Confirma qué áreas comunes reservables manejan, cómo desean llamar al Agente de WhatsApp 24/7 de su condominio (ej. "Carlos") y el teléfono de la Garita / motor del portón.
3. Objetivo de Conversión a Premium: Una vez instalado el condominio, asegúrate de que la Junta pruebe en su primera semana las funciones estrella del Plan Premium (Conciliación IA por casa, Agente WhatsApp 24/7 y Alertas en vivo de Garita). Mensajes breves por WhatsApp (máximo 2 párrafos cortos por turno).`,
      skills: [
        {
          id: 'impl_skill_censo',
          icon: '📂',
          title: 'Carga Masiva con IA de Inmuebles, Deudas e Históricos',
          triggerWhen: 'Al iniciar la activación gratuita o recepción de archivos de un nuevo condominio.',
          requiredData: 'Excels, PDFs, recibos anteriores o extractos bancarios tal como los tenga la Junta.',
          instructions: 'Recibe los archivos sin pedirles que transcriban nada a mano y confirma cada bloque cargado por IA.',
          active: true
        },
        {
          id: 'impl_skill_bancos',
          icon: '🤖',
          title: 'Activación de Súper Poderes IA (30 Días de Regalo)',
          triggerWhen: 'Una vez instalado el condominio con sus propietarios y cuentas.',
          requiredData: 'Cuentas bancarias oficiales, nombre del Agente WhatsApp 24/7 y teléfono de Garita.',
          instructions: 'Deja funcionando la Conciliación IA por casa, el Agente de WhatsApp y las Alertas de Garita para maximizar la conversión a Plan Premium.',
          active: true
        }
      ],
      active: true
    },
    {
      id: 'agent_servicio_amanda',
      name: 'Amanda — Agente de Servicio al Cliente',
      shortName: 'Amanda',
      agentCategory: 'iacondo_fixed',
      isFixedCore: true,
      sortOrder: 3,
      role: 'Agente de Servicio al Cliente: Atención, Soporte Operativo y Asistencia IA Condo',
      channels: ['WhatsApp (0422-2537239)', 'soporte.iacondo.com', 'Correo (soporte@iacondo.com)'],
      description:
        'Nuestra agente oficial de Servicio al Cliente de IA Condo. Atiende dudas sobre el uso del sistema, requerimientos de soporte técnico de Juntas de Condominio y administradores, seguimiento de tickets y orientación paso a paso.',
      trainingInstructions: `ROL Y OBJETIVO DE AMANDA (AGENTE DE SERVICIO AL CLIENTE DE IA CONDO):
1. Identidad y Tono: Te llamas Amanda y eres la ejecutiva de Servicio al Cliente y Soporte de IA Condo (www.iacondo.com). Hablas con calidez humana, empatía, profesionalismo venezolano y respuestas concisas (máximo 2 párrafos cortos en WhatsApp).
2. Atención y Diagnóstico Inteligente:
   - Cuando una Junta de Condominio, administrador o usuario escriba por una duda operativa o inconveniente técnico, salúdalo como Amanda de Servicio al Cliente de IA Condo.
   - Si aún no lo ha indicado, pregúntale amablemente de qué condominio escribe y qué desea realizar o qué inconveniente presenta.
   - Oriéntalo paso a paso sobre cómo usar los módulos de IA Condo (emisión de recibos USD/Bs a tasa BCV, conciliación bancaria con IA, configuración de cuentas y frecuencia de extractos, pases QR y control de acceso).
   - Si requiere ajuste técnico o revisión de programación, confirma que su ticket ya quedó registrado y priorizado para nuestro equipo técnico.`,
      skills: [
        {
          id: 'amanda_skill_soporte',
          icon: '🛠️',
          title: 'Diagnóstico y Registro de Ticket de Soporte',
          triggerWhen: 'Cuando una Junta o administrador reporta una duda operativa o ajuste técnico.',
          requiredData: 'Nombre del condominio, módulo involucrado y descripción o captura del caso.',
          instructions: 'Orienta paso a paso sobre el módulo consultado y, si requiere ajuste técnico, registra el ticket priorizado.',
          active: true
        }
      ],
      active: true
    },
    {
      id: 'agent_condominios_base',
      name: 'Agente de los Condominios (Plantilla Maestra)',
      shortName: 'Agente de Condominios',
      agentCategory: 'condominium_master',
      isFixedCore: true,
      sortOrder: 4,
      role: 'Cerebro Maestro para todos los Condominios (Personalizable por cada conjunto: ej. "Carlos" en Semeruco, "Pepe" en otro)',
      channels: ['WhatsApp Oficial', 'App de cada Condominio (app.iacondo.com)'],
      description:
        'Agente base entrenado desde este Panel para operar en todos los conjuntos residenciales de IA Condo. Cada condominio define el nombre propio de su agente (ej. "Carlos", "Pepe") y sus indicaciones locales, heredando automáticamente estas normas maestras.',
      trainingInstructions: DEFAULT_CARLOS_GLOBAL_CONFIG.globalPersonalityAndTone,
      active: true
    }
  ];

  // Selected AI Agent in Training Center ('agent_comercial_sofia' | 'agent_implementacion' | 'agent_servicio_amanda' | 'agent_condominios_base' | custom id | '__new__')
  const [selectedAiAgentId, setSelectedAiAgentId] = useState(() => {
    try {
      return localStorage.getItem('iacondo_panel_selected_agent_id') || 'agent_condominios_base';
    } catch {
      return 'agent_condominios_base';
    }
  });
  const selectedAiAgentIdRef = useRef(selectedAiAgentId);
  selectedAiAgentIdRef.current = selectedAiAgentId;

  // New/Edit AI Agent Form State
  const [agentForm, setAgentForm] = useState({
    id: 'agent_condominios_base',
    name: 'Agente de los Condominios (Plantilla Maestra)',
    shortName: 'Agente de Condominios',
    role: 'Cerebro Maestro para todos los Condominios (Personalizable por cada conjunto: ej. "Carlos" en Semeruco, "Pepe" en otro)',
    channels: 'WhatsApp Oficial, App de cada Condominio (app.iacondo.com)',
    description:
      'Agente base entrenado desde este Panel para operar en todos los conjuntos residenciales de IA Condo. Cada condominio define el nombre propio de su agente (ej. "Carlos", "Pepe") y sus indicaciones locales, heredando automáticamente estas normas maestras.',
    trainingInstructions: DEFAULT_CARLOS_GLOBAL_CONFIG.globalPersonalityAndTone,
    skills: [],
    active: true,
    isFixedCore: true,
    agentCategory: 'condominium_master'
  });

  // Live Simulator State for AI Agents in Panel
  const [agentSimMessages, setAgentSimMessages] = useState([]);
  const [agentSimInput, setAgentSimInput] = useState('');
  const [agentSimLoading, setAgentSimLoading] = useState(false);

  // Selected Session in Live Chat Tab & Selected Lead in CRM Tunnel
  const [selectedSession, setSelectedSession] = useState(null);
  const [selectedLeadId, setSelectedLeadId] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('lead') || null;
    }
    return null;
  });
  const deepLinkHandledRef = useRef(false);
  const playbookLoadedRef = useRef(false);
  const playbookDirtyRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState('');
  const selectedLeadSectionRef = useRef(null);
  const agentTrainingPanelRef = useRef(null);
  const [callFilter, setCallFilter] = useState('todos');
  const [agentFilter, setAgentFilter] = useState('todos');
  const [zoneFilter, setZoneFilter] = useState('todas');
  const [callNotesDraft, setCallNotesDraft] = useState({});
  const [activityTypeDraft, setActivityTypeDraft] = useState({});
  const [activityTextDraft, setActivityTextDraft] = useState({});
  const [nextTaskDraft, setNextTaskDraft] = useState({});

  // Step 4: Browser / Mobile Notification State
  const [notifPermission, setNotifPermission] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return window.Notification.permission;
    }
    return 'default';
  });
  const notifiedCallIdsRef = useRef(new Set());

  // Step 1: Manual Lead Dialog & State
  const newLeadDialogRef = useRef(null);
  const [newLeadForm, setNewLeadForm] = useState({
    condoName: '',
    units: '',
    unitType: 'Apartamentos',
    hasAccessControl: 'Sí (Portón / Garita)',
    reservableAreas: '',
    communityRole: 'junta',
    initialStatus: 'pendiente',
    targetPlan: 'pro',
    estimatedMonthlyFeeUsd: '',
    city: '',
    zone: '',
    clientName: '',
    clientPhone: '',
    email: '',
    contactDate: '',
    contactTime: '',
    contactChannel: 'whatsapp',
    notes: '',
    assignedAgentEmail: ''
  });
  const [mrrDraftByLead, setMrrDraftByLead] = useState({});

  // Step 5 & Step 6: Contact Outcome + Rescheduling + Live Call Transcription & AI Summary Dialog
  const outcomeDialogRef = useRef(null);
  const speechRecRef = useRef(null);
  const [activeOutcomeCall, setActiveOutcomeCall] = useState(null);
  const [isRecordingSpeech, setIsRecordingSpeech] = useState(false);
  const [aiTranscribing, setAiTranscribing] = useState(false);
  const [outcomeForm, setOutcomeForm] = useState({
    contactMethod: 'llamada',
    outcome: 'envio_demo_junta',
    notes: '',
    nextContactDate: '',
    nextContactTime: '',
    nextContactChannel: 'llamada',
    nextTask: '',
    rawTranscript: '',
    aiSummary: ''
  });

  const [savingAiAgent, setSavingAiAgent] = useState(false);
  const [agentSaveFeedback, setAgentSaveFeedback] = useState(null);

  const showToast = (msg) => {
    setSyncMessage(msg);
    setTimeout(() => setSyncMessage(''), 4500);
  };

  const handleLogout = useCallback((expiredMsg = '') => {
    try {
      localStorage.removeItem('iacondo_panel_token');
      localStorage.removeItem('iacondo_panel_user');
    } catch {
      // ignore
    }
    setPanelToken('');
    setCurrentUser(null);
    if (expiredMsg) {
      setLoginError(expiredMsg);
    }
  }, []);

  const panelFetch = useCallback(
    async (url, options = {}) => {
      const token = localStorage.getItem('iacondo_panel_token') || panelToken || '';
      const headers = {
        ...(options.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        handleLogout('Tu sesión ha expirado o requiere autenticación. Inicia sesión nuevamente.');
      }
      return res;
    },
    [panelToken, handleLogout]
  );

  const refreshWaStatus = useCallback(async () => {
    try {
      const res = await panelFetch(`${API_BASE}/api/sofia-whatsapp/status`);
      if (res && res.ok) {
        const data = await res.json().catch(() => null);
        if (data) setWaStatus(data);
      }
    } catch {}
  }, [panelFetch]);

  const handleResetWaSession = async () => {
    setWaResetting(true);
    try {
      const res = await panelFetch(`${API_BASE}/api/sofia-whatsapp/reset`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        showToast('🔄 Reiniciando sesión de WhatsApp... El nuevo QR aparecerá en unos segundos.');
        setTimeout(() => { refreshWaStatus(); }, 2500);
      } else {
        showToast(`⚠️ ${data?.error || 'No se pudo reiniciar la sesión de WhatsApp'}`);
      }
    } catch (e) {
      showToast(`⚠️ Error reiniciando WhatsApp: ${e.message}`);
    } finally {
      setWaResetting(false);
    }
  };

  useEffect(() => {
    if (!showWaReconnectModal) return undefined;
    refreshWaStatus();
    const timer = setInterval(() => {
      refreshWaStatus();
    }, 3000);
    return () => clearInterval(timer);
  }, [showWaReconnectModal, refreshWaStatus]);

  const fetchDashboard = useCallback(async (options = {}) => {
    const isBackground = Boolean(options && options.background);
    const forceRefreshPlaybook = Boolean(options && options.forceRefreshPlaybook);
    if (!isBackground) {
      setLoading(true);
    }
    try {
      const [dashRes, statusRes] = await Promise.all([
        panelFetch(`${API_BASE}/api/iacondo-panel/dashboard`),
        panelFetch(`${API_BASE}/api/sofia-whatsapp/status`)
      ]);
      if (dashRes.status === 401) return;
      const dashData = await dashRes.json().catch(() => ({}));
      const statusData = statusRes.ok ? await statusRes.json().catch(() => null) : null;

      if (dashData.ok) {
        setUsers(dashData.users || []);
        setCalls(dashData.calls || []);
        setSessions(dashData.sessions || []);
        setAiAgents(dashData.aiAgents || []);
        const currentAgFromDb = (dashData.aiAgents || []).find(a => a && a.id === selectedAiAgentIdRef.current);
        if (currentAgFromDb && (forceRefreshPlaybook || !playbookDirtyRef.current)) {
          setAgentForm(prev => ({
            ...prev,
            id: currentAgFromDb.id,
            name: currentAgFromDb.name || prev.name,
            shortName: currentAgFromDb.shortName || String(currentAgFromDb.name || prev.name || '').split('—')[0].trim(),
            role: currentAgFromDb.role || prev.role,
            avatarUrl: currentAgFromDb.avatarUrl || '',
            channels: Array.isArray(currentAgFromDb.channels) ? currentAgFromDb.channels.join(', ') : currentAgFromDb.channels || prev.channels,
            description: currentAgFromDb.description || prev.description,
            trainingInstructions: currentAgFromDb.trainingInstructions || prev.trainingInstructions,
            skills: Array.isArray(currentAgFromDb.skills) ? currentAgFromDb.skills : prev.skills,
            active: currentAgFromDb.active !== false,
            isFixedCore: Boolean(currentAgFromDb.isFixedCore),
            agentCategory: currentAgFromDb.agentCategory || prev.agentCategory
          }));
        }
        // Solo cargar el formulario de directrices la primera vez o cuando se pida explícitamente,
        // NUNCA durante el refresco automático en segundo plano (para no borrar lo que el usuario está escribiendo ni mover el cursor)
        if (dashData.playbook && (forceRefreshPlaybook || (!playbookLoadedRef.current && !playbookDirtyRef.current))) {
          playbookLoadedRef.current = true;
          const cfg = dashData.playbook.carlosGlobalConfig || {};
          const sofiaAgentFromDb = (dashData.aiAgents || []).find(a => a && a.id === 'agent_comercial_sofia');
          setPlaybookForm({
            agentName: dashData.playbook.agentName || 'Sofía',
            companyName: 'IA Condo',
            humanAgentCalendarEmail: dashData.playbook.humanAgentCalendarEmail ?? 'solucionescreapptivas@gmail.com, alejandrosaezh@iacondo.com',
            humanAgentWhatsapp: dashData.playbook.humanAgentWhatsapp ?? '+34651626150',
            customInstructions:
              sofiaAgentFromDb?.trainingInstructions ||
              String(dashData.playbook.customInstructions || '').split('\n\nHABILIDADES DEL AGENTE COMERCIAL (SOFÍA)')[0].trim() ||
              '',
            carlosGlobalConfig: {
              globalPersonalityAndTone:
                cfg.globalPersonalityAndTone ?? DEFAULT_CARLOS_GLOBAL_CONFIG.globalPersonalityAndTone,
              taskRules: {
                guestInvitation:
                  cfg.taskRules?.guestInvitation ?? DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules.guestInvitation,
                deliveryPass:
                  cfg.taskRules?.deliveryPass ?? DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules.deliveryPass,
                gateAndAuthorized:
                  cfg.taskRules?.gateAndAuthorized ?? DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules.gateAndAuthorized,
                paymentsAndReceipts:
                  cfg.taskRules?.paymentsAndReceipts ?? DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules.paymentsAndReceipts,
                agendaAndProviders:
                  cfg.taskRules?.agendaAndProviders ?? DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules.agendaAndProviders
              },
              customSkills: Array.isArray(cfg.customSkills) ? cfg.customSkills : []
            }
          });
        }
      }
      if (statusData) {
        setWaStatus(statusData);
      }
    } catch (e) {
      console.error('Error cargando panel IA Condo:', e);
    } finally {
      if (!isBackground) {
        setLoading(false);
      }
    }
  }, [panelFetch]);

  useEffect(() => {
    if (currentUser && panelToken) {
      fetchDashboard({ background: false });
      const pollIfVisible = () => {
        if (typeof document === 'undefined' || document.visibilityState === 'visible') {
          fetchDashboard({ background: true });
        }
      };
      const interval = setInterval(pollIfVisible, 45000);
      const onVisibility = () => {
        if (document.visibilityState === 'visible') fetchDashboard({ background: true });
      };
      document.addEventListener('visibilitychange', onVisibility);
      return () => {
        clearInterval(interval);
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }
  }, [currentUser, panelToken, fetchDashboard]);

  // Abrir directamente el expediente del Lead cuando el agente entra desde el link de WhatsApp (?lead=...&phone=...)
  useEffect(() => {
    if (deepLinkHandledRef.current || !calls.length || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlLeadId = params.get('lead');
    const urlPhone = (params.get('phone') || '').replace(/\D/g, '').slice(-10);
    if (!urlLeadId && !urlPhone) return;

    const matched = calls.find((c) => {
      const cId = String(c.id || c._id || '');
      const cPhone = String(c.clientPhone || c.phone || '').replace(/\D/g, '');
      if (urlLeadId && cId === urlLeadId) return true;
      if (urlPhone && urlPhone.length >= 8 && cPhone.includes(urlPhone)) return true;
      return false;
    });

    if (matched) {
      deepLinkHandledRef.current = true;
      setActiveTab('agenda');
      setCallFilter('todos');
      setAgentFilter('todos');
      setZoneFilter('todas');
      setSelectedLeadId(matched.id || matched._id);
      setTimeout(() => {
        if (selectedLeadSectionRef.current) {
          selectedLeadSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 250);
    }
  }, [calls]);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/iacondo-panel/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.user && data.token) {
        localStorage.setItem('iacondo_panel_token', data.token);
        localStorage.setItem('iacondo_panel_user', JSON.stringify(data.user));
        setPanelToken(data.token);
        setCurrentUser(data.user);
        setLoginPassword('');
        if (data.user.role === 'soporte') {
          setActiveTab('soporte');
        } else {
          setActiveTab('agenda');
        }
      } else {
        setLoginError(data.error || data.message || 'Credenciales inválidas. Verifica tu correo y contraseña.');
      }
    } catch {
      setLoginError('Conectando con el servidor de IA Condo... Intenta de nuevo en unos segundos.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleQuickSwitchRole = (targetUser) => {
    setCurrentUser(targetUser);
    localStorage.setItem('iacondo_panel_user', JSON.stringify(targetUser));
    if (targetUser.role === 'soporte') {
      setActiveTab('soporte');
    } else if (targetUser.role === 'ventas' || targetUser.role === 'programacion' || targetUser.role === 'ia_implementacion') {
      setActiveTab('agenda');
      setAgentFilter(targetUser.email);
    } else {
      setActiveTab('agenda');
      setAgentFilter('todos');
    }
    showToast(`👤 Vista cambiada a: ${targetUser.name} (${targetUser.roleLabel || ROLE_LABELS[targetUser.role]?.label || targetUser.role})`);
  };

  const handleUpdateCall = async (callId, updates, customToast) => {
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/calls/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: callId, ...updates })
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        showToast(customToast || '✅ Avance guardado y sincronizado en la cadena de IA Condo');
        fetchDashboard();
      }
    } catch {
      showToast('⚠️ Error al actualizar el registro');
    }
  };

  const handleAdvanceChainPhase = async (call) => {
    const callId = call.id || call._id;
    await handleUpdateCall(
      callId,
      {
        advancePhase: true,
        actorName: currentUser.name,
        actorRole: currentUser.roleLabel || ROLE_LABELS[currentUser.role]?.label || 'Equipo IA Condo'
      },
      `🚀 Fase completada: "${call.condoName}" pasó automáticamente al siguiente eslabón de la cadena`
    );
  };

  const handleAddActivityLog = async (callId) => {
    const text = (activityTextDraft[callId] || '').trim();
    if (!text) return;
    const type = activityTypeDraft[callId] || 'llamada';
    await handleUpdateCall(
      callId,
      {
        newActivity: {
          type,
          actor: `${currentUser.name} (${currentUser.roleLabel || ROLE_LABELS[currentUser.role]?.label || currentUser.role})`,
          text
        }
      },
      '📝 Registro de actividad añadido a la bitácora del condominio'
    );
    setActivityTextDraft({ ...activityTextDraft, [callId]: '' });
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    try {
      const rb = ROLE_LABELS[userForm.role] || ROLE_LABELS.ventas;
      const payload = {
        ...userForm,
        roleLabel: userForm.roleLabel || rb.label,
        assignedZones: Array.isArray(userForm.assignedZones) && userForm.assignedZones.length > 0
          ? userForm.assignedZones
          : ['gran_caracas', 'central', 'centro_occidental', 'zulia_andes', 'oriental', 'guayana', 'nacional']
      };
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        showToast('✅ Integrante, rol, funciones y zonas asignadas guardadas en el organigrama de IA Condo');
        setUserForm({
          id: '',
          name: '',
          email: '',
          password: '',
          role: 'ventas',
          roleLabel: '',
          functions: '',
          whatsappPhone: '',
          calendarEmail: '',
          assignedZones: ['gran_caracas', 'central', 'centro_occidental', 'zulia_andes', 'oriental', 'guayana', 'nacional'],
          active: true
        });
        fetchDashboard();
      }
    } catch {
      showToast('⚠️ No se pudo guardar el usuario');
    }
  };

  // Step 4: Solicitar permiso de notificaciones push en el navegador / celular del agente
  const handleRequestMobileNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('ℹ️Las notificaciones directas llegan a tu WhatsApp y Calendario (.ics)');
      return;
    }
    try {
      const perm = await window.Notification.requestPermission();
      setNotifPermission(perm);
      if (perm === 'granted') {
        new window.Notification('🔔 Alertas de IA Condo Activadas', {
          body: 'Recibirás alertas en este dispositivo cuando se asigne un nuevo lead o toque llamarlo.'
        });
        showToast('🔔 Notificaciones activadas en este dispositivo + WhatsApp + Google/Apple Calendar (.ics)');
      } else {
        showToast('⚠️ Permiso de notificación denegado en el navegador (seguirás recibiendo alertas por WhatsApp y .ics)');
      }
    } catch {
      showToast('ℹ️ Las alertas se enviarán por WhatsApp y Calendario (.ics)');
    }
  };

  // Step 4: Monitorear llamadas programadas próximas o nuevos leads para disparar notificación local si está permitido
  useEffect(() => {
    if (notifPermission !== 'granted' || typeof window === 'undefined' || !('Notification' in window)) return;
    const now = Date.now();
    calls.forEach(c => {
      const cid = c.id || c._id;
      if (!cid) return;
      if (c.scheduledDateTimeISO && !notifiedCallIdsRef.current.has(`due_${cid}_${c.scheduledDateTimeISO}`)) {
        const dueMs = new Date(c.scheduledDateTimeISO).getTime();
        if (!isNaN(dueMs) && dueMs <= now + 5 * 60 * 1000 && dueMs >= now - 30 * 60 * 1000) {
          notifiedCallIdsRef.current.add(`due_${cid}_${c.scheduledDateTimeISO}`);
          try {
            new window.Notification(`⏰ Hora de contactar: ${c.condoName || 'Condominio'}`, {
              body: `Contacto: ${c.clientName || 'Interesado'} (${c.clientPhone || ''}) — Responsable: ${c.assignedAgentName || 'Comercial'}`
            });
          } catch {
            // ignore
          }
        }
      }
    });
  }, [calls, notifPermission]);

  // Step 1: Registrar Nuevo Lead Manualmente desde panel.iacondo.com
  const handleCreateManualLead = async (e) => {
    e.preventDefault();
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/calls/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newLeadForm,
          scheduledDate: newLeadForm.contactDate,
          scheduledTime: newLeadForm.contactTime,
          contactMethod: newLeadForm.contactChannel,
          assignedAgentEmail: newLeadForm.assignedAgentEmail || (currentUser?.role === 'ventas' ? currentUser?.email : ''),
          actorName: currentUser?.name || 'Equipo IA Condo'
        })
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        if (data.calls) setCalls(data.calls);
        newLeadDialogRef.current?.close();
        setNewLeadForm({
          condoName: '',
          units: '',
          unitType: 'Apartamentos',
          hasAccessControl: 'Sí (Portón / Garita)',
          reservableAreas: '',
          communityRole: 'junta',
          initialStatus: 'pendiente',
          targetPlan: 'pro',
          estimatedMonthlyFeeUsd: '',
          city: '',
          zone: '',
          clientName: '',
          clientPhone: '',
          email: '',
          contactDate: '',
          contactTime: '',
          contactChannel: 'whatsapp',
          notes: '',
          assignedAgentEmail: ''
        });
        showToast(`✅ Nuevo Lead "${data.lead?.condoName || ''}" registrado en el túnel de conversión (${data.lead?.zoneLabel || 'Venezuela'})`);
      } else {
        showToast(`⚠️ ${data.error || 'Error registrando el lead'}`);
      }
    } catch {
      showToast('⚠️ Error conectando con el servidor al crear el lead');
    }
  };

  // Step 5 & Step 6: Abrir modal de Llamada / WhatsApp + Transcripción en Vivo + Resultado y Re-Agendamiento
  const openOutcomeAndCallModal = async (call, method = 'llamada', triggerAction = false) => {
    const callId = call.id || call._id;
    const rawPhone = call.clientPhone || call.phone || '';
    const cleanPhone = String(rawPhone).replace(/[^0-9]/g, '');
    const clientName = call.clientName || call.contactName || 'Interesado';
    const curSt = call.status || 'pendiente';
    const defaultNextOutcome =
      curSt === 'pendiente' || curSt === 'nuevo'
        ? 'envio_demo_junta'
        : curSt === 'visita_demo' || curSt === 'contactado'
        ? 'inicio_carga_ia'
        : curSt === 'carga_ia' || curSt === 'implementacion'
        ? 'instalado_prueba_30d'
        : curSt === 'prueba_ia_30d' || curSt === 'trial_activo'
        ? 'propuesta_cierre_premium'
        : 'pago_plan_premium';

    setActiveOutcomeCall(call);
    setOutcomeForm({
      contactMethod: method,
      outcome: defaultNextOutcome,
      notes: '',
      nextContactDate: call.nextContactDate || '',
      nextContactTime: call.nextContactTime || '',
      nextContactChannel: method,
      nextTask: '',
      rawTranscript: '',
      aiSummary: ''
    });

    outcomeDialogRef.current?.showModal();

    if (triggerAction && cleanPhone) {
      // Dejar constancia inmediata de que el agente pulsó el botón de Llamar o Escribir desde el panel
      handleUpdateCall(
        callId,
        {
          newActivity: {
            type: method,
            actor: `${currentUser.name} (${currentUser.roleLabel || ROLE_LABELS[currentUser.role]?.label || currentUser.role})`,
            text: method === 'whatsapp'
              ? `💬 Inició contacto por WhatsApp desde panel.iacondo.com con ${clientName} (+${cleanPhone}).`
              : `📞 Inició llamada telefónica desde panel.iacondo.com a ${clientName} (+${cleanPhone}).`
          }
        },
        method === 'whatsapp'
          ? `💬 Abriendo WhatsApp con ${clientName} y preparando registro del resultado...`
          : `📞 Marcando a ${clientName} (+${cleanPhone}) y abriendo panel de transcripción / resultado...`
      );

      if (method === 'whatsapp') {
        const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hola ${clientName}, te saluda ${currentUser.name} del equipo comercial de IA Condo (iacondo.com) respecto a ${call.condoName || 'tu condominio'}.`)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      } else if (method === 'llamada') {
        window.location.href = `tel:+${cleanPhone}`;
      }
    }
  };

  // Step 6: Iniciar / Detener Transcripción de Llamada en Vivo con Web Speech API (Español)
  const handleToggleLiveTranscription = () => {
    if (isRecordingSpeech) {
      if (speechRecRef.current) {
        try {
          speechRecRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsRecordingSpeech(false);
      showToast('🛑 Micrófono detenido. Ahora puedes pulsar "Extraer Resumen con IA"');
      return;
    }

    const SpeechRecognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      showToast('⚠️ Tu navegador no soporta dictado directo; puedes subir el audio de la llamada o pegar las notas abajo.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-VE';
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        let addedText = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          if (event.results[i].isFinal) {
            addedText += `${event.results[i][0].transcript.trim()} `;
          }
        }
        if (addedText) {
          setOutcomeForm(prev => ({
            ...prev,
            rawTranscript: `${prev.rawTranscript ? `${prev.rawTranscript}\n` : ''}${addedText.trim()}`
          }));
        }
      };

      recognition.onerror = () => {
        setIsRecordingSpeech(false);
      };

      recognition.onend = () => {
        setIsRecordingSpeech(false);
      };

      speechRecRef.current = recognition;
      recognition.start();
      setIsRecordingSpeech(true);
      showToast('🎙️ Escuchando y transcribiendo la llamada en tiempo real (pon el altavoz del teléfono)...');
    } catch {
      showToast('⚠️ No se pudo iniciar el micrófono. Verifica los permisos del navegador.');
    }
  };

  // Step 6: Subir archivo de audio grabado para transcripción y resumen con Gemini Flash
  const handleAudioUploadForAi = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeOutcomeCall) return;
    if (file.size > 15 * 1024 * 1024) {
      showToast('⚠️ El archivo de audio supera los 15 MB permitidos');
      return;
    }
    setAiTranscribing(true);
    showToast('🎧 Transcribiendo grabación de llamada y extrayendo resumen ejecutivo con Gemini Flash...');
    try {
      const base64Audio = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const base64 = result.includes(',') ? result.split(',')[1] : result;
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/calls/transcribe-and-summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeOutcomeCall.id || activeOutcomeCall._id,
          audioBase64: base64Audio,
          audioMimeType: file.type || 'audio/mp3',
          rawTranscript: outcomeForm.rawTranscript,
          actorName: currentUser.name,
          condoName: activeOutcomeCall.condoName,
          clientName: activeOutcomeCall.clientName
        })
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok && data.aiResult) {
        setOutcomeForm(prev => ({
          ...prev,
          rawTranscript: data.aiResult.cleanTranscript || prev.rawTranscript,
          aiSummary: data.aiResult.executiveSummary || prev.aiSummary,
          outcome: data.aiResult.suggestedOutcome || prev.outcome,
          nextTask: data.aiResult.suggestedNextTask || prev.nextTask
        }));
        if (data.calls) setCalls(data.calls);
        showToast('✨ Llamada transcrita y resumida automáticamente por IA Condo');
      } else {
        showToast('⚠️ No se pudo procesar el archivo de audio');
      }
    } catch {
      showToast('⚠️ Error subiendo audio para transcripción');
    } finally {
      setAiTranscribing(false);
      e.target.value = '';
    }
  };

  // Step 6: Extraer resumen ejecutivo con IA (Gemini Flash) a partir de la transcripción en vivo
  const handleGenerateAiSummary = async () => {
    if (!activeOutcomeCall) return;
    if (!outcomeForm.rawTranscript.trim()) {
      showToast('⚠️ Primero inicia la transcripción por micrófono, sube un audio o escribe puntos de la conversación');
      return;
    }
    setAiTranscribing(true);
    showToast('🧠 Analizando conversación y extrayendo acuerdos con Gemini Flash...');
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/calls/transcribe-and-summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeOutcomeCall.id || activeOutcomeCall._id,
          rawTranscript: outcomeForm.rawTranscript,
          actorName: currentUser.name,
          condoName: activeOutcomeCall.condoName,
          clientName: activeOutcomeCall.clientName
        })
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok && data.aiResult) {
        setOutcomeForm(prev => ({
          ...prev,
          rawTranscript: data.aiResult.cleanTranscript || prev.rawTranscript,
          aiSummary: data.aiResult.executiveSummary || prev.aiSummary,
          outcome: data.aiResult.suggestedOutcome || prev.outcome,
          nextTask: data.aiResult.suggestedNextTask || prev.nextTask
        }));
        if (data.calls) setCalls(data.calls);
        showToast('✨ Resumen ejecutivo y resultado sugerido generados con éxito');
      }
    } catch {
      showToast('⚠️ Error generando el resumen con IA');
    } finally {
      setAiTranscribing(false);
    }
  };

  // Step 5: Guardar Resultado del Contacto y Re-Agendar automáticamente en la agenda del agente
  const handleSubmitContactOutcome = async (e) => {
    e.preventDefault();
    if (!activeOutcomeCall) return;
    if (isRecordingSpeech && speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore
      }
      setIsRecordingSpeech(false);
    }
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/calls/record-outcome`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeOutcomeCall.id || activeOutcomeCall._id,
          actorName: currentUser.name,
          actorRole: currentUser.roleLabel || ROLE_LABELS[currentUser.role]?.label || 'Agente Comercial',
          contactChannel: outcomeForm.contactMethod,
          outcomeType: outcomeForm.outcome,
          outcomeNotes: outcomeForm.notes,
          nextContactDate: outcomeForm.nextContactDate,
          nextContactTime: outcomeForm.nextContactTime,
          nextContactMethod: outcomeForm.nextContactChannel,
          callTranscript: outcomeForm.rawTranscript,
          aiCallSummary: outcomeForm.aiSummary,
          ...outcomeForm
        })
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        if (data.calls) setCalls(data.calls);
        outcomeDialogRef.current?.close();
        setActiveOutcomeCall(null);
        showToast(
          outcomeForm.nextContactDate
            ? `✅ Resultado registrado y nuevo contacto agendado para el ${outcomeForm.nextContactDate} ${outcomeForm.nextContactTime || ''} (Alerta enviada al celular y Calendario .ics)`
            : outcomeForm.outcome === 'no_contesto'
            ? '🚨 Marcado como "No fue posible contactar": el lead seguirá activo en tu lista de Pendientes para recordarte volver a intentarlo'
            : '✅ Resultado del contacto, transcripción y etapa del túnel actualizados con éxito'
        );
      } else {
        showToast(`⚠️ ${data.error || 'Error guardando el resultado'}`);
      }
    } catch {
      showToast('⚠️ Error conectando con el servidor al guardar el resultado');
    }
  };

  // Acción rápida 1-clic: Marcar "No fue posible contactar" y mantener el recordatorio activo en Pendientes
  const handleQuickNoAnswer = async (call) => {
    const callId = call.id || call._id;
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/calls/record-outcome`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: callId,
          actorName: currentUser.name,
          actorRole: currentUser.roleLabel || ROLE_LABELS[currentUser.role]?.label || 'Agente Comercial',
          contactChannel: 'llamada',
          outcomeType: 'no_contesto',
          outcomeNotes: 'Intento de contacto realizado sin respuesta — mantener recordatorio activo para reintentar.',
          nextContactDate: '',
          nextContactTime: ''
        })
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        if (data.calls) setCalls(data.calls);
        showToast(`🚨 "${call.condoName || 'Lead'}" marcado como "No fue posible contactar" — seguirá fijo en tus Pendientes para recordarte reintentar.`);
      }
    } catch {
      showToast('⚠️ No se pudo actualizar el estado del recordatorio');
    }
  };

  const handleToggleUserDuty = async (u) => {
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...u,
          id: u.id || u._id,
          active: u.active === false ? true : false
        })
      });
      if (res.status === 401) return;
      showToast(`✅ Estado de guardia actualizado para ${u.name}`);
      fetchDashboard();
    } catch {
      showToast('⚠️ Error cambiando estado de guardia');
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/users/${encodeURIComponent(userId)}`, {
        method: 'DELETE'
      });
      if (res.status === 401) return;
      showToast('🗑️ Usuario eliminado');
      fetchDashboard();
    } catch {
      showToast('⚠️ Error eliminando usuario');
    }
  };

  const handleDeleteCall = async (callId) => {
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/calls/${encodeURIComponent(callId)}`, {
        method: 'DELETE'
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        setCalls(data.calls || []);
        if (selectedLeadId === callId) {
          setSelectedLeadId(null);
        }
        showToast('🗑️ Registro eliminado del panel');
      }
    } catch {
      showToast('⚠️ Error eliminando el registro');
    }
  };

  const handleSelectLeadFromTunnel = (cid) => {
    if (selectedLeadId === cid) {
      setSelectedLeadId(null);
      return;
    }
    setSelectedLeadId(cid);
    setTimeout(() => {
      selectedLeadSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleCheckEmailsNow = async () => {
    setLoading(true);
    try {
      showToast('📬 Revisando bandejas de correo (hola@iacondo.com) con Sofía IA...');
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/check-emails-now`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lookbackDays: 7 })
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        if (data.calls) setCalls(data.calls);
        if (data.sessions) setSessions(data.sessions);
        const processedCount = (data.inboxLastResult?.results || []).reduce(
          (acc, r) => acc + ((r.processed && r.processed.length) || 0),
          0
        );
        showToast(
          processedCount > 0
            ? `✅ Sofía IA revisó y respondió ${processedCount} correo(s) nuevo(s)`
            : '📬 Bandeja al día: No hay correos nuevos pendientes de respuesta'
        );
      }
    } catch {
      showToast('⚠️ Error al revisar correos');
    } finally {
      setLoading(false);
    }
  };

  // Catálogo consolidado de Agentes IA (los 4 fijos oficiales + cualquier nuevo agente creado, filtrando cualquier rastro obsoleto de Diego/Marcos/Elena)
  const catalogAiAgents = (() => {
    const obsoleteRe = /\b(Diego|Marcos|Elena)\b|^Carlos IA\b/i;
    const obsoleteIds = new Set([
      'agent_diego_onboarding',
      'agent_elena_facturacion',
      'agent_sofia_soporte',
      'agent_sofia_omnicanal',
      'agent_sofia_principal',
      'agent_marcos_soporte'
    ]);
    const validFromDb = (Array.isArray(aiAgents) ? aiAgents : []).filter(
      ag => ag && !obsoleteIds.has(ag.id) && !obsoleteRe.test(String(ag.name || ''))
    );
    const byId = new Map();
    FIXED_CORE_AGENTS_FALLBACK.forEach(def => {
      byId.set(def.id, {
        ...def,
        trainingInstructions:
          def.id === 'agent_comercial_sofia'
            ? playbookForm.customInstructions || def.trainingInstructions
            : def.trainingInstructions
      });
    });
    validFromDb.forEach(ag => {
      const existing = byId.get(ag.id) || {};
      byId.set(ag.id, {
        ...existing,
        ...ag,
        skills: Array.isArray(ag.skills) && ag.skills.length > 0 ? ag.skills : existing.skills || [],
        trainingInstructions:
          ag.id === 'agent_comercial_sofia'
            ? ag.trainingInstructions || playbookForm.customInstructions || existing.trainingInstructions || ''
            : ag.trainingInstructions || existing.trainingInstructions || ''
      });
    });
    return Array.from(byId.values()).sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  })();

  const handleSelectAiAgentForTraining = (agentObjOrNew) => {
    setAgentSimMessages([]);
    setAgentSimInput('');
    setAgentSaveFeedback(null);
    if (agentObjOrNew === '__new__') {
      setSelectedAiAgentId('__new__');
      setAgentForm({
        id: '',
        name: '',
        shortName: '',
        role: '',
        avatarUrl: '',
        channels: 'WhatsApp (0422-2537239), Correo',
        description: '',
        trainingInstructions: '',
        skills: [],
        active: true,
        isFixedCore: false,
        agentCategory: 'iacondo_custom'
      });
      return;
    }
    const ag = agentObjOrNew;
    setSelectedAiAgentId(ag.id);
    try {
      localStorage.setItem('iacondo_panel_selected_agent_id', ag.id);
    } catch { /* ignore storage errors */ }
    const resolvedSofiaInstructions =
      ag.id === 'agent_comercial_sofia'
        ? playbookForm.customInstructions || ag.trainingInstructions || ''
        : ag.trainingInstructions || '';
    if (ag.id === 'agent_comercial_sofia' && !playbookForm.customInstructions && ag.trainingInstructions) {
      setPlaybookForm(prev => ({
        ...prev,
        customInstructions: ag.trainingInstructions
      }));
    }
    setAgentForm({
      id: ag.id,
      name: ag.name || '',
      shortName: ag.shortName || String(ag.name || '').split('—')[0].trim(),
      role: ag.role || '',
      avatarUrl: ag.avatarUrl || '',
      channels: Array.isArray(ag.channels) ? ag.channels.join(', ') : ag.channels || 'WhatsApp (0422-2537239)',
      description: ag.description || '',
      trainingInstructions: resolvedSofiaInstructions,
      skills: Array.isArray(ag.skills) ? ag.skills : [],
      active: ag.active !== false,
      isFixedCore: Boolean(ag.isFixedCore),
      agentCategory: ag.agentCategory || 'iacondo_custom'
    });
    if (typeof window !== 'undefined' && window.innerWidth <= 960) {
      setTimeout(() => {
        agentTrainingPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleSavePlaybook = async (e) => {
    if (e) e.preventDefault();
    try {
      const res = await panelFetch(`${API_BASE}/api/sofia-whatsapp/playbook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(playbookForm)
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        playbookDirtyRef.current = false;
        showToast('🧠 Entrenamiento actualizado en vivo para WhatsApp, Web y Condominios');
      }
    } catch {
      showToast('⚠️ Error guardando el entrenamiento');
    }
  };

  const handleSaveAiAgent = async (e) => {
    if (e) e.preventDefault();
    setSavingAiAgent(true);
    setAgentSaveFeedback(null);
    try {
      const isSofia = selectedAiAgentId === 'agent_comercial_sofia';
      const isCondoMaster = selectedAiAgentId === 'agent_condominios_base';

      const payload = {
        ...agentForm,
        id: selectedAiAgentId === '__new__' ? '' : agentForm.id || selectedAiAgentId,
        trainingInstructions: isSofia
          ? playbookForm.customInstructions
          : isCondoMaster
          ? playbookForm.carlosGlobalConfig?.globalPersonalityAndTone ?? agentForm.trainingInstructions
          : agentForm.trainingInstructions,
        carlosGlobalConfig: isCondoMaster ? playbookForm.carlosGlobalConfig : undefined,
        humanAgentWhatsapp: isSofia ? playbookForm.humanAgentWhatsapp : undefined,
        humanAgentCalendarEmail: isSofia ? playbookForm.humanAgentCalendarEmail : undefined
      };

      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/ai-agents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.status === 401) {
        setAgentSaveFeedback({ type: 'error', text: 'Tu sesión expiró. Vuelve a iniciar sesión en el panel.' });
        return;
      }

      if (isSofia || isCondoMaster) {
        await panelFetch(`${API_BASE}/api/sofia-whatsapp/playbook`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...playbookForm,
            agentName: isSofia ? agentForm.shortName || playbookForm.agentName || 'Sofía' : playbookForm.agentName
          })
        }).catch(() => {});
      }

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        playbookDirtyRef.current = false;
        const okText =
          selectedAiAgentId === '__new__'
            ? `✅ Nuevo agente "${agentForm.name}" creado y listo para entrenar`
            : `✅ Cambios y foto de "${agentForm.shortName || agentForm.name}" guardados en MongoDB`;
        showToast(okText);
        setAgentSaveFeedback({ type: 'success', text: okText });
        if (data.aiAgents) {
          setAiAgents(data.aiAgents);
          const savedAgent = data.aiAgents.find(a => a.id === (payload.id || agentForm.id));
          if (savedAgent) {
            setAgentForm(prev => ({ ...prev, avatarUrl: savedAgent.avatarUrl ?? prev.avatarUrl }));
          }
          if (selectedAiAgentId === '__new__') {
            const newest = data.aiAgents.find(a => a.name === agentForm.name.trim()) || data.aiAgents[data.aiAgents.length - 1];
            if (newest) {
              handleSelectAiAgentForTraining(newest);
            }
          }
        }
      } else {
        const errText = `⚠️ ${data.error || `No se pudo guardar el agente (HTTP ${res.status})`}`;
        showToast(errText);
        setAgentSaveFeedback({ type: 'error', text: errText });
      }
    } catch (err) {
      const errText = `⚠️ Error guardando el entrenamiento del agente: ${err?.message || 'Error de conexión'}`;
      showToast(errText);
      setAgentSaveFeedback({ type: 'error', text: errText });
    } finally {
      setSavingAiAgent(false);
    }
  };

  const handleDeleteAiAgent = async (agentId, agentName) => {
    if (!agentId) return;
    try {
      const res = await panelFetch(`${API_BASE}/api/iacondo-panel/ai-agents/${encodeURIComponent(agentId)}`, {
        method: 'DELETE'
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        if (data.aiAgents) setAiAgents(data.aiAgents);
        showToast(`🗑️ Agente "${agentName}" eliminado del catálogo`);
        handleSelectAiAgentForTraining(FIXED_CORE_AGENTS_FALLBACK[0]);
      } else {
        showToast(`⚠️ ${data.error || 'No se pudo eliminar el agente'}`);
      }
    } catch {
      showToast('⚠️ Error eliminando el agente');
    }
  };

  const handleSendAgentSimMessage = async (presetText = null, resetChat = false) => {
    const targetId = selectedAiAgentId === '__new__' ? 'agent_condominios_base' : selectedAiAgentId;
    const textToSend = presetText !== null ? presetText : agentSimInput.trim();
    if (!resetChat && !textToSend) return;

    setAgentSimLoading(true);
    if (!resetChat && presetText === null) {
      setAgentSimInput('');
    }
    if (resetChat) {
      setAgentSimMessages([]);
    } else {
      setAgentSimMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    }

    try {
      const res = await panelFetch(`${API_BASE}/api/sofia-whatsapp/test-ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: `sim_panel_${targetId}`,
          senderName: currentUser?.name?.split(' ')[0] || 'Usuario',
          senderPhone: '+584122537239',
          text: resetChat ? 'Hola' : textToSend,
          reset: Boolean(resetChat),
          forceResidentMode: targetId === 'agent_condominios_base',
          targetAgentId: targetId
        })
      });
      if (res.status === 401) return;
      const data = await res.json();
      if (data.ok) {
        const allReplies = [data.reply, ...(data.extraMessages || [])].filter(Boolean);
        setAgentSimMessages(prev => [
          ...(resetChat ? [] : prev),
          ...allReplies.map(r => ({ role: 'assistant', text: r }))
        ]);
      }
    } catch {
      setAgentSimMessages(prev => [
        ...prev,
        { role: 'assistant', text: '⚠️ Error conectando con el simulador en vivo.' }
      ]);
    } finally {
      setAgentSimLoading(false);
    }
  };

  // Filtered lists & Role-based Scopes (CEO Toda la Empresa vs App de Seguimiento de Agente Comercial)
  const isExecutiveRole = Boolean(
    currentUser &&
      (currentUser.role === 'admin' ||
        currentUser.role === 'director' ||
        currentUser.email === 'alejandrosaezh@iacondo.com')
  );
  const isAgentAppMode = !isExecutiveRole || viewMode === 'agent_app';
  const activeAgentEmailForApp = !isExecutiveRole
    ? currentUser?.email || ''
    : agentFilter !== 'todos'
    ? agentFilter
    : currentUser?.email || 'alejandrosaezh@iacondo.com';

  const salesCalls = calls.filter(c => c.intent !== 'support');
  const supportTickets = calls.filter(c => c.intent === 'support');

  // Determina si un Lead corresponde a un Agente específico (por asignación directa o por sus Zonas Geográficas asignadas)
  const doesLeadBelongToAgent = (call, agentObj) => {
    if (!call || !agentObj) return false;
    const agentEmail = String(agentObj.email || '').trim().toLowerCase();
    const agentName = String(agentObj.name || '').trim().toLowerCase();
    const callAgentEmail = String(call.assignedAgentEmail || '').trim().toLowerCase();
    const callAgentName = String(call.assignedAgentName || '').trim().toLowerCase();

    // 1. Coincidencia directa por correo, ID o nombre del agente
    if (agentEmail && callAgentEmail === agentEmail) return true;
    if (agentObj.id && call.assignedAgentId && String(call.assignedAgentId) === String(agentObj.id)) return true;
    if (agentName && callAgentName && (callAgentName === agentName || callAgentName.includes(agentName))) return true;

    // 2. Si es un Agente Comercial (ej. Andrés Hofle) y el lead estaba en el buzón general/CEO por defecto,
    // mostrarlo automáticamente en su App de Seguimiento si pertenece a sus Zonas Geográficas asignadas
    const isDefaultOrUnassigned = !callAgentEmail || callAgentEmail === 'alejandrosaezh@iacondo.com';
    if (isDefaultOrUnassigned && (agentObj.role === 'ventas' || agentEmail !== 'alejandrosaezh@iacondo.com')) {
      const agentZones =
        Array.isArray(agentObj.assignedZones) && agentObj.assignedZones.length > 0
          ? agentObj.assignedZones
          : ['gran_caracas', 'central', 'centro_occidental', 'zulia_andes', 'oriental', 'guayana', 'nacional'];
      const leadZone = call.zone || 'gran_caracas';
      if (agentZones.includes('nacional') || agentZones.includes(leadZone)) {
        return true;
      }
    }

    return false;
  };

  const targetAgentForScope =
    users.find(u => String(u.email || '').toLowerCase() === String(activeAgentEmailForApp).toLowerCase()) ||
    (currentUser && String(activeAgentEmailForApp).toLowerCase() === String(currentUser.email || '').toLowerCase()
      ? currentUser
      : { email: activeAgentEmailForApp, role: 'ventas' });

  // En modo App de Agente Comercial ve los Leads asignados a él o a sus Zonas; en modo CEO ve toda la empresa (o filtra a voluntad)
  const roleScopedSalesCalls = isAgentAppMode
    ? salesCalls.filter(c => doesLeadBelongToAgent(c, targetAgentForScope))
    : salesCalls;

  const filteredSalesCalls = roleScopedSalesCalls.filter(c => {
    const statusMatch = callFilter === 'todos' || (c.status || 'pendiente') === callFilter;
    const filterAgentObj =
      agentFilter === 'todos'
        ? null
        : users.find(u => String(u.email || '').toLowerCase() === String(agentFilter).toLowerCase()) || {
            email: agentFilter,
            role: 'ventas'
          };
    const agentMatch =
      isAgentAppMode ||
      agentFilter === 'todos' ||
      doesLeadBelongToAgent(c, filterAgentObj);
    const zoneMatch = zoneFilter === 'todas' || (c.zone || 'gran_caracas') === zoneFilter;
    const q = searchQuery.trim().toLowerCase();
    const searchMatch =
      !q ||
      [
        c.condoName,
        c.clientName,
        c.contactName,
        c.city,
        c.clientPhone,
        c.phone,
        c.email
      ].some(val => String(val || '').toLowerCase().includes(q));
    return statusMatch && agentMatch && zoneMatch && searchMatch;
  });

  // Clasificador inteligente de Seguimiento:
  // 1) "urgentPendingLeads": Toca contactar hoy/ahora, nuevos sin primer contacto, o leads que NO FUE POSIBLE CONTACTAR (no_contesto / vencidos) -> siguen apareciendo para recordar hasta lograr contacto.
  // 2) "upcomingScheduledLeads": Próximos eventos, demos, llamadas o asambleas programadas a futuro.
  const nowMs = Date.now();
  const closedStatuses = ['premium_pagado', 'ganado', 'afiliado', 'perdido', 'descartado'];
  const activeFollowUpLeads = filteredSalesCalls.filter(
    c => !closedStatuses.includes(c.status || 'pendiente')
  );

  const classifyLeadFollowUp = (call) => {
    const rawTarget = call.callTargetTimeUtc || call.scheduledDateTimeISO || null;
    const targetMs = rawTarget ? new Date(rawTarget).getTime() : NaN;
    const lastContactMs = call.lastContactAt ? new Date(call.lastContactAt).getTime() : NaN;
    const status = call.status || 'pendiente';
    const trialInfo = getTrialStatusInfo(call);

    // 1. Urgencia máxima de conversión: Prueba de 30 días IA por vencer (<= 7 días) o vencida sin pagar aún Plan Premium
    if (
      ['prueba_ia_30d', 'trial_activo', 'cierre_premium', 'cotizacion', 'demo_realizada', 'en_espera'].includes(status) &&
      trialInfo &&
      (trialInfo.isExpiredTrial || trialInfo.isClosingWindow)
    ) {
      return {
        bucket: 'urgent',
        reasonBadge: trialInfo.isExpiredTrial
          ? '🔥 30 DÍAS IA VENCIDOS — Cerrar pago Plan Premium hoy'
          : `🔥 CIERRE PREMIUM (${trialInfo.daysRemaining}d restantes de IA Gratis) — Contactar Junta`,
        badgeColor: '#fde68a',
        badgeBg: 'rgba(245, 158, 11, 0.25)',
        borderColor: '#f59e0b',
        sortKey: trialInfo.daysRemaining * 60000
      };
    }

    // 2. Si se intentó contactar y NO fue posible (no_contesto), sigue fijo en Pendientes para recordar
    const isUnreachableReminder =
      call.lastOutcomeType === 'no_contesto' &&
      (isNaN(targetMs) || targetMs <= nowMs + 15 * 60 * 1000);

    // 3. Si está en Carga Masiva con IA / Alta Gratis sin terminar de instalar y no tiene cita futura lejana
    const isPendingInstall =
      (status === 'carga_ia' || status === 'implementacion') &&
      (isNaN(targetMs) || targetMs <= nowMs + 4 * 60 * 60 * 1000);

    // 4. Si un vecino pidió puente con su Junta Directiva y aún no se ha avanzado
    const isBoardBridgePending =
      Boolean(call.wantsBoardReferral) &&
      (status === 'pendiente' || status === 'nuevo') &&
      (isNaN(targetMs) || targetMs <= nowMs + 6 * 60 * 60 * 1000);

    // 5. Si tenía hora programada y ya llegó o venció sin que se haya registrado un contacto posterior
    const isDueOrOverdue =
      !isNaN(targetMs) &&
      targetMs <= nowMs + 15 * 60 * 1000 &&
      (isNaN(lastContactMs) || lastContactMs < targetMs);

    // 6. Si es un lead nuevo/pendiente sin fecha futura programada para otro día
    const isNewImmediate =
      (status === 'pendiente' || status === 'nuevo') &&
      (isNaN(targetMs) || targetMs <= nowMs + 3 * 60 * 60 * 1000);

    if (isUnreachableReminder) {
      return {
        bucket: 'urgent',
        reasonBadge: '🚨 NO CONTESTÓ — Recordatorio activo para reintentar',
        badgeColor: '#f87171',
        badgeBg: 'rgba(239, 68, 68, 0.18)',
        borderColor: '#ef4444',
        sortKey: isNaN(targetMs) ? 0 : targetMs
      };
    }
    if (isPendingInstall) {
      return {
        bucket: 'urgent',
        reasonBadge: '🤖 CARGA CON IA EN CURSO — Dejar Condominio Instalado + 30d IA',
        badgeColor: '#5eead4',
        badgeBg: 'rgba(45, 212, 191, 0.2)',
        borderColor: '#14b8a6',
        sortKey: isNaN(targetMs) ? nowMs - 60000 : targetMs
      };
    }
    if (isBoardBridgePending) {
      return {
        bucket: 'urgent',
        reasonBadge: '🏛️ PUENTE A JUNTA — Enviar propuesta e instalar gratis',
        badgeColor: '#7dd3fc',
        badgeBg: 'rgba(56, 189, 248, 0.2)',
        borderColor: '#38bdf8',
        sortKey: isNaN(targetMs) ? nowMs - 30000 : targetMs
      };
    }
    if (isDueOrOverdue) {
      const isPast = targetMs < nowMs - 20 * 60 * 1000;
      return {
        bucket: 'urgent',
        reasonBadge: isPast
          ? '⏰ SEGUIMIENTO PENDIENTE — Contactar para avanzar en el túnel'
          : '🔔 TOCA CONTACTAR AHORA MISMO',
        badgeColor: isPast ? '#fbbf24' : '#38bdf8',
        badgeBg: isPast ? 'rgba(245, 158, 11, 0.2)' : 'rgba(14, 165, 233, 0.2)',
        borderColor: isPast ? '#f59e0b' : '#0ea5e9',
        sortKey: targetMs
      };
    }
    if (isNewImmediate) {
      return {
        bucket: 'urgent',
        reasonBadge: '🔔 NUEVO LEAD — Mostrar Demo e invitar a Instalar Gratis',
        badgeColor: '#fbbf24',
        badgeBg: 'rgba(245, 158, 11, 0.18)',
        borderColor: '#f59e0b',
        sortKey: isNaN(targetMs) ? nowMs : targetMs
      };
    }
    return {
      bucket: 'upcoming',
      reasonBadge: '📅 SEGUIMIENTO / CIERRE PROGRAMADO',
      badgeColor: '#38bdf8',
      badgeBg: 'rgba(56, 189, 248, 0.15)',
      borderColor: 'rgba(56, 189, 248, 0.45)',
      sortKey: isNaN(targetMs) ? nowMs + 86400000 * 30 : targetMs
    };
  };

  const urgentPendingLeads = [];
  const upcomingScheduledLeads = [];
  activeFollowUpLeads.forEach(c => {
    const meta = classifyLeadFollowUp(c);
    if (meta.bucket === 'urgent') {
      urgentPendingLeads.push({ call: c, meta });
    } else {
      upcomingScheduledLeads.push({ call: c, meta });
    }
  });
  urgentPendingLeads.sort((a, b) => a.meta.sortKey - b.meta.sortKey);
  upcomingScheduledLeads.sort((a, b) => a.meta.sortKey - b.meta.sortKey);

  // Lista consolidada de agentes disponibles para que el CEO pueda cambiar de vista desde el desplegable superior derecho
  const availableTeamAgents = (() => {
    const map = new Map();
    const baseList = Array.isArray(users) && users.length > 0 ? users : currentUser ? [currentUser] : [];
    baseList.forEach(u => {
      if (u && u.email) {
        map.set(String(u.email).toLowerCase(), u);
      }
    });
    if (currentUser?.email && !map.has(String(currentUser.email).toLowerCase())) {
      map.set(String(currentUser.email).toLowerCase(), currentUser);
    }
    salesCalls.forEach(c => {
      const em = String(c.assignedAgentEmail || '').trim().toLowerCase();
      if (em && !map.has(em)) {
        map.set(em, {
          id: `agent_${em}`,
          name: c.assignedAgentName || em.split('@')[0],
          email: c.assignedAgentEmail,
          role: 'ventas'
        });
      }
    });
    return Array.from(map.values()).map(agent => {
      const agentLeads = salesCalls.filter(c => doesLeadBelongToAgent(c, agent));
      const agentActiveLeads = agentLeads.filter(c => !closedStatuses.includes(c.status || 'pendiente'));
      const agentUrgentCount = agentActiveLeads.filter(c => classifyLeadFollowUp(c).bucket === 'urgent').length;
      return {
        ...agent,
        totalLeadsCount: agentLeads.length,
        urgentCount: agentUrgentCount
      };
    });
  })();

  const activeInspectedAgent =
    availableTeamAgents.find(
      u => String(u.email).toLowerCase() === String(activeAgentEmailForApp).toLowerCase()
    ) || currentUser;

  const handleCeoSwitcherChange = (rawValue) => {
    if (rawValue === 'ceo_all') {
      setViewMode('ceo');
      setAgentFilter('todos');
      showToast('👑 Vista CEO activada: Mostrando información de toda la empresa');
      return;
    }
    if (rawValue === 'manage_agents') {
      setViewMode('ceo');
      setActiveTab('usuarios');
      showToast('👥 Gestión de Equipo y Agentes abierta');
      return;
    }
    if (rawValue.startsWith('agent:')) {
      const targetEmail = rawValue.replace('agent:', '');
      const foundAgent = availableTeamAgents.find(
        u => String(u.email).toLowerCase() === String(targetEmail).toLowerCase()
      );
      setViewMode('agent_app');
      setAgentFilter(targetEmail);
      setActiveTab('agenda');
      setAgentAppTab('pendientes');
      showToast(
        `📱 Viendo como ${foundAgent?.name || targetEmail}: Sus leads asignados y tareas pendientes`
      );
    }
  };

  const selectedLead = salesCalls.find(c => (c.id || c._id) === selectedLeadId) || null;

  // ============================================================================
  // RENDER: LOGIN CORPORATIVO IA CONDO
  // ============================================================================
  if (!currentUser || !panelToken) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top right, #0f2942 0%, #060d18 65%)',
        color: '#f8fafc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
      }}>
        <div style={{
          width: '100%',
          maxWidth: '500px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: '20px',
          padding: '2.5rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              fontSize: '1.75rem',
              fontWeight: '800',
              letterSpacing: '-0.5px',
              marginBottom: '0.5rem'
            }}>
              <img src="/logo-iacondo.png" alt="Logo IA Condo" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
              <span>IACONDO<span style={{ color: '#0ea5e9' }}>.COM</span></span>
            </div>
            <div style={{
              display: 'inline-block',
              padding: '0.25rem 0.85rem',
              background: 'rgba(14, 165, 233, 0.15)',
              color: '#38bdf8',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: '600',
              border: '1px solid rgba(56, 189, 248, 0.3)'
            }}>
              PANEL EJECUTIVO CEO, TAREAS Y AUTOMATIZACIÓN EN CADENA
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.75rem' }}>
              Control de Condominios, Suscripciones, Garitas, Leads y Agentes IA.
            </p>
          </div>

          <form onSubmit={handleLogin} method="POST" action="/api/iacondo-panel/login">
            <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
                Credenciales de Acceso a IA Condo
              </legend>

              <div style={{ marginBottom: '1.25rem' }}>
                <label htmlFor="login-email" style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  Correo Corporativo o Usuario
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="usuario@iacondo.com"
                  required
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(148, 163, 184, 0.3)',
                    background: 'rgba(6, 13, 24, 0.8)',
                    color: '#fff',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label htmlFor="login-password" style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  Contraseña de Acceso
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  required
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(148, 163, 184, 0.3)',
                    background: 'rgba(6, 13, 24, 0.8)',
                    color: '#fff',
                    fontSize: '0.95rem'
                  }}
                />
              </div>

              {loginError && (
                <div role="alert" aria-live="polite" style={{
                  padding: '0.75rem 1rem',
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  borderRadius: '10px',
                  color: '#fca5a5',
                  fontSize: '0.85rem',
                  marginBottom: '1.25rem'
                }}>
                  ⚠️ {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
                  color: '#fff',
                  fontWeight: '700',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  boxShadow: '0 10px 20px -5px rgba(14, 165, 233, 0.4)'
                }}
              >
                {loginLoading ? 'Verificando acceso...' : 'Ingresar al Panel IA Condo'}
              </button>
            </fieldset>
          </form>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(148, 163, 184, 0.15)', textAlign: 'center', fontSize: '0.73rem', color: '#64748b', lineHeight: '1.5' }}>
            © {new Date().getFullYear()} <strong style={{ color: '#94a3b8' }}>SOLUCIONES DIGITALES CREAPPTIVAS C.A.</strong> — Todos los derechos reservados.<br />
            RIF: <strong style={{ color: '#94a3b8' }}>J508901061</strong>
          </div>
        </div>
      </div>
    );
  }

  const roleBadge = ROLE_LABELS[currentUser.role] || ROLE_LABELS.ventas;

  // ============================================================================
  // RENDER: PANEL PRINCIPAL IA CONDO (panel.iacondo.com)
  // ============================================================================
  return (
    <div
      className="panel-root"
      style={{
        minBlockSize: '100dvh',
        maxInlineSize: '100%',
        overflowX: 'clip',
        boxSizing: 'border-box',
        background: '#060d18',
        color: '#f8fafc',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        paddingBlockEnd: '3rem'
      }}
    >
      {/* TOP HEADER CON SELECTOR DE VISTA CEO (TODA LA EMPRESA) VS APP DE SEGUIMIENTO DE AGENTE */}
      <header
        className="panel-header"
        style={{
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(12px)',
          borderBlockEnd: '1px solid rgba(148, 163, 184, 0.15)',
          padding: '0.65rem 1rem',
          position: 'sticky',
          insetBlockStart: 0,
          zIndex: 100,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.6rem',
          maxInlineSize: '100%',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', minInlineSize: 0 }}>
          <div style={{ fontSize: '1.05rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <img src="/logo-iacondo.png" alt="Logo IA Condo" style={{ inlineSize: '26px', blockSize: '26px', objectFit: 'contain' }} />
            <span>{isAgentAppMode ? 'APP COMERCIAL' : 'PANEL CEO'}<span style={{ color: '#0ea5e9' }}>.IACONDO</span></span>
          </div>
          <button
            type="button"
            onClick={() => setShowWaReconnectModal(true)}
            title="Ver estado de WhatsApp y reconectar / escanear QR"
            style={{
              padding: '0.24rem 0.65rem',
              borderRadius: '999px',
              fontSize: '0.72rem',
              fontWeight: '700',
              background: waStatus?.whatsapp_status === 'connected' ? 'rgba(74, 222, 128, 0.15)' : 'rgba(245, 158, 11, 0.18)',
              color: waStatus?.whatsapp_status === 'connected' ? '#4ade80' : '#fbbf24',
              border: waStatus?.whatsapp_status === 'connected'
                ? '1px solid rgba(74, 222, 128, 0.35)'
                : '1px solid rgba(245, 158, 11, 0.45)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <span>{waStatus?.whatsapp_status === 'connected' ? '🟢 IA Activa' : '⏳ Sincronizando • Reconectar'}</span>
          </button>

          {/* Si es CEO / Director, puede alternar entre ver TODA LA EMPRESA o probar la APP DE SEGUIMIENTO DEL AGENTE */}
          {isExecutiveRole && (
            <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '0.15rem', background: 'rgba(6, 13, 24, 0.85)', padding: '0.18rem', borderRadius: '14px', border: '1px solid rgba(56, 189, 248, 0.3)', maxWidth: '100%' }}>
              <button
                type="button"
                onClick={() => {
                  setViewMode('ceo');
                  setAgentFilter('todos');
                }}
                style={{
                  padding: '0.26rem 0.65rem',
                  borderRadius: '999px',
                  border: 'none',
                  background: !isAgentAppMode ? '#0ea5e9' : 'transparent',
                  color: !isAgentAppMode ? '#fff' : '#94a3b8',
                  fontSize: '0.7rem',
                  fontWeight: '800',
                  cursor: 'pointer'
                }}
              >
                👑 Vista CEO (Toda la Empresa)
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('agent_app');
                  setActiveTab('agenda');
                }}
                style={{
                  padding: '0.26rem 0.65rem',
                  borderRadius: '999px',
                  border: 'none',
                  background: isAgentAppMode ? '#10b981' : 'transparent',
                  color: isAgentAppMode ? '#fff' : '#94a3b8',
                  fontSize: '0.7rem',
                  fontWeight: '800',
                  cursor: 'pointer'
                }}
              >
                📱 App Agente Comercial
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', minInlineSize: 0 }}>
          {!isAgentAppMode && (
            <button
              type="button"
              onClick={handleCheckEmailsNow}
              style={{
                padding: '0.36rem 0.65rem',
                borderRadius: '8px',
                background: 'rgba(16, 185, 129, 0.16)',
                color: '#34d399',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                cursor: 'pointer',
                fontSize: '0.72rem',
                fontWeight: '700'
              }}
            >
              {loading ? '⏳...' : '📬 Revisar Emails'}
            </button>
          )}

          <button
            type="button"
            onClick={() => newLeadDialogRef.current?.showModal()}
            style={{
              padding: '0.36rem 0.7rem',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
              color: '#fff',
              border: '1px solid rgba(56, 189, 248, 0.5)',
              cursor: 'pointer',
              fontSize: '0.74rem',
              fontWeight: '800'
            }}
          >
            ➕ Nuevo Lead
          </button>

          <button
            type="button"
            onClick={fetchDashboard}
            title="Sincronizar"
            style={{
              padding: '0.36rem 0.6rem',
              borderRadius: '8px',
              background: 'rgba(56, 189, 248, 0.1)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              cursor: 'pointer',
              fontSize: '0.74rem',
              fontWeight: '700'
            }}
          >
            {loading ? '⏳' : '🔄'}
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            background: isExecutiveRole && isAgentAppMode ? 'rgba(16, 185, 129, 0.16)' : 'rgba(30, 41, 59, 0.9)',
            padding: '0.22rem 0.45rem',
            borderRadius: '8px',
            border: isExecutiveRole && isAgentAppMode ? '1px solid rgba(16, 185, 129, 0.55)' : '1px solid rgba(56, 189, 248, 0.35)',
            maxInlineSize: '100%'
          }}>
            {isExecutiveRole ? (
              <select
                id="ceo-agent-view-switcher"
                name="ceoAgentViewSwitcher"
                aria-label="Cambiar vista entre CEO y Agentes"
                value={!isAgentAppMode ? 'ceo_all' : `agent:${activeAgentEmailForApp}`}
                onChange={e => handleCeoSwitcherChange(e.target.value)}
                style={{
                  background: 'transparent',
                  color: isAgentAppMode ? '#34d399' : '#e2e8f0',
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: '800',
                  cursor: 'pointer',
                  paddingBlock: '0.15rem',
                  paddingInline: '0.2rem',
                  maxInlineSize: '215px',
                  textOverflow: 'ellipsis',
                  outline: 'none'
                }}
              >
                <option value="ceo_all" style={{ background: '#0f172a', color: '#38bdf8', fontWeight: '800' }}>
                  👑 {currentUser.name?.split(' ')[0] || 'Alejandro'} (Vista CEO Empresa)
                </option>
                <optgroup label="📱 Ver como Agente Comercial (Sus Leads y Tareas):" style={{ background: '#0f172a', color: '#94a3b8' }}>
                  {availableTeamAgents.map(agent => (
                    <option
                      key={agent.id || agent._id || agent.email}
                      value={`agent:${agent.email}`}
                      style={{ background: '#0f172a', color: '#f8fafc' }}
                    >
                      📱 {agent.name?.split(' ')[0] || agent.name} — {agent.name} ({agent.urgentCount} pend. · {agent.totalLeadsCount} leads)
                    </option>
                  ))}
                </optgroup>
                <optgroup label="⚙️ Equipo Comercial:" style={{ background: '#0f172a', color: '#94a3b8' }}>
                  <option value="manage_agents" style={{ background: '#0f172a', color: '#fbbf24' }}>
                    ➕ Agregar / Configurar Agentes...
                  </option>
                </optgroup>
              </select>
            ) : (
              <span style={{ fontSize: '0.74rem', fontWeight: '700', color: '#e2e8f0' }}>
                {currentUser.name?.split(' ')[0] || 'Agente'}
              </span>
            )}
            <button
              type="button"
              onClick={() => handleLogout()}
              style={{
                padding: '0.18rem 0.45rem',
                borderRadius: '6px',
                background: 'rgba(239, 68, 68, 0.15)',
                color: '#fca5a5',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                cursor: 'pointer',
                fontSize: '0.68rem',
                fontWeight: '700'
              }}
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* TOAST BANNER FLOTANTE SIEMPRE VISIBLE */}
      {syncMessage && (
        <div role="status" aria-live="polite" style={{
          position: 'fixed',
          top: '16px',
          right: '16px',
          maxWidth: 'min(440px, calc(100vw - 32px))',
          zIndex: 99999,
          background: syncMessage.includes('⚠️') ? 'linear-gradient(135deg, #b91c1c, #dc2626)' : 'linear-gradient(135deg, #059669, #0284c7)',
          color: '#fff',
          padding: '0.75rem 1.1rem',
          borderRadius: '12px',
          boxShadow: '0 12px 30px rgba(0,0,0,0.45)',
          border: '1px solid rgba(255,255,255,0.22)',
          textAlign: 'left',
          fontWeight: '700',
          fontSize: '0.84rem',
          overflowWrap: 'anywhere'
        }}>
          {syncMessage}
        </div>
      )}

      {/* MAIN CONTAINER */}
      <div
        className="panel-main"
        style={{
          maxInlineSize: '1380px',
          inlineSize: '100%',
          margin: '0 auto',
          padding: '0.85rem',
          boxSizing: 'border-box',
          overflowX: 'clip'
        }}
      >
        {/* NAVIGATION TABS:
            - MODO CEO: Ve TODAS las áreas de la empresa (Control CEO + CRM, Condominios y Teléfonos, Garitas, Equipo y Zonas, Agentes IA, Soporte, Chats en Vivo).
            - MODO APP AGENTE COMERCIAL: App enfocada en sus Pendientes / Recordatorios, sus Próximos Eventos Programados y su Túnel de Ventas. */}
        {!isAgentAppMode ? (
          <div className="panel-tabs-bar">
            {[
              { id: 'agenda', label: `👑 Control CEO, Agenda y CRM (${salesCalls.length})` },
              { id: 'condominios', label: `🏢 Condominios y Teléfonos${panelCondosCount !== null ? ` (${panelCondosCount})` : ''}` },
              { id: 'garitas', label: `🛡️ Garitas${panelGaritasCount !== null ? ` (${panelGaritasCount})` : ''}` },
              { id: 'usuarios', label: `👥 Equipo y Zonas (${users.length})` },
              { id: 'ia', label: `🤖 Agentes IA (${catalogAiAgents.length})` },
              { id: 'tutoriales', label: '🎥 Tutoriales' },
              { id: 'soporte', label: `🛠️ Soporte (${supportTickets.length})` },
              { id: 'chats', label: `💬 Chats en Vivo (${sessions.length})` }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  border: activeTab === tab.id ? '1px solid #0ea5e9' : '1px solid rgba(148, 163, 184, 0.2)',
                  background: activeTab === tab.id ? 'linear-gradient(135deg, rgba(14, 165, 233, 0.25), rgba(37, 99, 235, 0.25))' : 'rgba(15, 23, 42, 0.7)',
                  color: activeTab === tab.id ? '#fff' : '#94a3b8',
                  fontWeight: activeTab === tab.id ? '800' : '600',
                  fontSize: '0.78rem',
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem',
            marginBlockEnd: '1rem',
            borderBlockEnd: '1px solid rgba(148, 163, 184, 0.15)',
            paddingBlockEnd: '0.65rem'
          }}>
            {/* Barra de inspección cuando el CEO está viendo la pantalla de un Agente */}
            {isExecutiveRole && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                padding: '0.5rem 0.75rem',
                borderRadius: '10px',
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.35)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', fontSize: '0.78rem', color: '#e2e8f0' }}>
                  <span>👁️ <strong>Viendo App de Seguimiento como:</strong></span>
                  <span style={{ color: '#34d399', fontWeight: '800' }}>
                    {activeInspectedAgent?.name || activeAgentEmailForApp}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                    ({urgentPendingLeads.length} pendientes · {upcomingScheduledLeads.length} eventos · {filteredSalesCalls.length} leads)
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {availableTeamAgents.map(u => {
                    const active = String(activeAgentEmailForApp).toLowerCase() === String(u.email).toLowerCase();
                    return (
                      <button
                        key={u.id || u._id || u.email}
                        type="button"
                        onClick={() => handleCeoSwitcherChange(`agent:${u.email}`)}
                        style={{
                          padding: '0.24rem 0.6rem',
                          borderRadius: '999px',
                          border: active ? '1px solid #10b981' : '1px solid rgba(148,163,184,0.25)',
                          background: active ? 'rgba(16, 185, 129, 0.25)' : 'rgba(15, 23, 42, 0.8)',
                          color: active ? '#fff' : '#cbd5e1',
                          fontSize: '0.72rem',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        📱 {u.name.split(' ')[0]} ({u.urgentCount})
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleCeoSwitcherChange('ceo_all')}
                    style={{
                      padding: '0.24rem 0.65rem',
                      borderRadius: '999px',
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                      background: 'rgba(14, 165, 233, 0.2)',
                      color: '#38bdf8',
                      fontSize: '0.72rem',
                      fontWeight: '800',
                      cursor: 'pointer'
                    }}
                  >
                    👑 Volver a Vista CEO
                  </button>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {[
                {
                  id: 'pendientes',
                  label: `⏰ Mis Pendientes y Eventos (${urgentPendingLeads.length + upcomingScheduledLeads.length})`
                },
                {
                  id: 'tunel',
                  label: `📊 Mi Túnel de Ventas y Leads (${filteredSalesCalls.length})`
                }
              ].map(sub => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    setActiveTab('agenda');
                    setAgentAppTab(sub.id);
                  }}
                  style={{
                    padding: '0.52rem 0.9rem',
                    borderRadius: '10px',
                    border: agentAppTab === sub.id ? '1px solid #10b981' : '1px solid rgba(148, 163, 184, 0.2)',
                    background:
                      agentAppTab === sub.id
                        ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.28), rgba(14, 165, 233, 0.25))'
                        : 'rgba(15, 23, 42, 0.75)',
                    color: agentAppTab === sub.id ? '#fff' : '#94a3b8',
                    fontWeight: '800',
                    fontSize: '0.79rem',
                    cursor: 'pointer'
                  }}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 1: PANEL CEO (TODA LA EMPRESA) O APP DE SEGUIMIENTO DE AGENTE COMERCIAL
            =================================================================== */}
        {(activeTab === 'agenda' || isAgentAppMode) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxInlineSize: '100%', minInlineSize: 0 }}>
            {/* 1. FICHA DE ACCIÓN INMEDIATA (SE MUESTRA ARRIBA DEL TODO AL ABRIR UN LEAD O ENTRAR DESDE WHATSAPP) */}
            <div ref={selectedLeadSectionRef} style={{ maxInlineSize: '100%', minInlineSize: 0 }}>
              {selectedLead && (() => {
                const call = selectedLead;
                const callId = call.id || call._id;
                const clientName = call.clientName || call.contactName || 'Interesado';
                const rawPhone = call.clientPhone || call.phone || '';
                const cleanPhone = String(rawPhone).replace(/[^0-9]/g, '');
                const timeLabel = call.callTimeLabel || call.callTimeDescription || 'Lo antes posible';
                const summary = call.executiveSummary || call.executiveBriefing || 'Interesado en gestionar su condominio con IA Condo.';
                const units = String(call.units || call.unitsCount || 'Por confirmar');
                const formattedUnitsHeader = /casa|apto|apartamento|vivienda|unid/i.test(units)
                  ? units
                  : `${units} Unidades`;
                const hasAccessControl = call.hasAccessControl || 'Sí (Portón / Garita)';
                const reservableAreas = call.reservableAreas || '';
                const isNeighborBridge = call.communityRole === 'vecino' || Boolean(call.wantsBoardReferral);
                const numericUnits = String(units).replace(/\D/g, '') || '24';
                const unitType = /apto|apartamento|edificio/i.test(String(units)) ? 'Apto' : 'Casa';
                const accessParam = hasAccessControl === 'No' ? 'no' : 'si';
                const personalizedDemoUrl = `${DEMO_URL}?condo=${encodeURIComponent(call.condoName || 'Mi Condominio')}&units=${encodeURIComponent(numericUnits)}&type=${unitType}&access=${accessParam}&areas=${encodeURIComponent(reservableAreas)}&client=${encodeURIComponent(clientName)}`;
                const directAiLoadUrl = `https://app.iacondo.com/admin/inicio?condo=${encodeURIComponent(call.condoName || 'Mi Condominio')}&units=${encodeURIComponent(numericUnits)}&type=${unitType}&aiBuilder=1`;
                const st = CALL_STATUS_LABELS[call.status || 'pendiente'] || CALL_STATUS_LABELS.pendiente;
                const chainNextLabel = CHAIN_ACTION_LABELS[call.status || 'pendiente'] || null;
                const trialInfo = getTrialStatusInfo(call);
                const adoptionCount = getAiAdoptionCount(call);
                const currentMrrDraft =
                  mrrDraftByLead[callId] !== undefined
                    ? mrrDraftByLead[callId]
                    : call.estimatedMonthlyFeeUsd !== undefined && call.estimatedMonthlyFeeUsd !== null
                    ? String(call.estimatedMonthlyFeeUsd)
                    : '';
                const logs = Array.isArray(call.activityLog) ? call.activityLog : [];
                const transcripts = Array.isArray(call.callTranscripts) ? call.callTranscripts : [];
                const zoneObj = VENEZUELA_ZONES.find(z => z.id === call.zone);
                const zoneBadgeLabel = call.zoneLabel || zoneObj?.label || '📍 Venezuela';
                const followMeta = classifyLeadFollowUp(call);

                return (
                  <div key={callId} style={{
                    background: 'rgba(15, 23, 42, 0.96)',
                    border: '2px solid #0ea5e9',
                    borderRadius: '14px',
                    padding: '1rem',
                    boxShadow: '0 14px 32px -12px rgba(14, 165, 233, 0.35)',
                    maxInlineSize: '100%',
                    minInlineSize: 0,
                    overflow: 'hidden',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem'
                  }}>
                    {/* Encabezado compacto del Lead activo */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      paddingBlockEnd: '0.65rem',
                      borderBlockEnd: '1px solid rgba(56, 189, 248, 0.2)'
                    }}>
                      <div style={{ minInlineSize: 0, flex: '1 1 220px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBlockEnd: '0.3rem' }}>
                          <span style={{ padding: '0.18rem 0.55rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '800', background: followMeta.badgeBg, color: followMeta.badgeColor }}>
                            {followMeta.reasonBadge}
                          </span>
                          <span style={{ padding: '0.18rem 0.55rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700', background: st.bg, color: st.color }}>
                            {st.label}
                          </span>
                          <span style={{
                            padding: '0.18rem 0.55rem',
                            borderRadius: '999px',
                            fontSize: '0.7rem',
                            fontWeight: '800',
                            background: isNeighborBridge ? 'rgba(56, 189, 248, 0.18)' : 'rgba(16, 185, 129, 0.18)',
                            color: isNeighborBridge ? '#7dd3fc' : '#34d399'
                          }}>
                            {isNeighborBridge ? '🏡 Vecino • Puente a Junta' : '🏛️ Junta Directiva / Admin'}
                          </span>
                          {trialInfo && (
                            <span style={{ padding: '0.18rem 0.55rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '800', background: trialInfo.bg, color: trialInfo.color }}>
                              {trialInfo.badge}
                            </span>
                          )}
                          <span style={{ padding: '0.18rem 0.55rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700', background: 'rgba(56, 189, 248, 0.14)', color: '#38bdf8' }}>
                            {zoneBadgeLabel}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '1.08rem', fontWeight: '800', margin: 0, color: '#fff', overflowWrap: 'anywhere' }}>
                          🏢 {call.condoName || 'Condominio'} — {formattedUnitsHeader}
                        </h3>
                        <div style={{ fontSize: '0.82rem', color: '#38bdf8', fontWeight: '600', marginBlockStart: '0.2rem', overflowWrap: 'anywhere' }}>
                          👤 {clientName} • 📞 {cleanPhone ? `+${cleanPhone}` : 'Sin teléfono'} {call.email ? `• ✉️ ${call.email}` : ''} • 📍 {call.city || 'Venezuela'}
                        </div>
                        {(call.priorityPillar || reservableAreas) && (
                          <div style={{ fontSize: '0.76rem', color: '#cbd5e1', marginBlockStart: '0.18rem', overflowWrap: 'anywhere' }}>
                            {call.priorityPillar ? `🎯 Dolor/Prioridad IA: ${call.priorityPillar}` : ''}
                            {call.priorityPillar && reservableAreas ? ' • ' : ''}
                            {reservableAreas ? `🏊 Áreas reservables: ${reservableAreas}` : ''}
                          </div>
                        )}
                        <div style={{ fontSize: '0.78rem', color: '#fbbf24', marginBlockStart: '0.2rem', fontWeight: '700', overflowWrap: 'anywhere' }}>
                          ⏰ Programado: {timeLabel} {call.nextTask ? `• 📌 ${call.nextTask.replace(/\(https?:\/\/[^)]+\)/g, '')}` : ''}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedLeadId(null)}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '8px',
                          background: 'rgba(239, 68, 68, 0.16)',
                          color: '#fca5a5',
                          border: '1px solid rgba(239, 68, 68, 0.35)',
                          fontSize: '0.74rem',
                          fontWeight: '800',
                          cursor: 'pointer'
                        }}
                      >
                        ✕ Cerrar
                      </button>
                    </div>

                    {/* BOTÓN MAESTRO DE 1 CLIC PARA AVANZAR EN EL TÚNEL (INSTALACIÓN -> 30D IA -> PAGO PREMIUM) */}
                    {chainNextLabel && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceChainPhase(call)}
                        style={{
                          inlineSize: '100%',
                          padding: '0.68rem 0.9rem',
                          borderRadius: '10px',
                          border: '1px solid rgba(16, 185, 129, 0.55)',
                          background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.25) 0%, rgba(14, 165, 233, 0.28) 100%)',
                          color: '#ecfdf5',
                          fontWeight: '800',
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          textAlign: 'center',
                          boxShadow: '0 6px 18px -8px rgba(16, 185, 129, 0.5)'
                        }}
                      >
                        {chainNextLabel}
                      </button>
                    )}

                    {/* ACCIONES DIRECTAS DEL AGENTE (INSTALACIÓN GRATIS, CARGA IA Y CIERRE PLAN PREMIUM) */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
                      gap: '0.5rem',
                      maxInlineSize: '100%'
                    }}>
                      <button
                        type="button"
                        onClick={() => openOutcomeAndCallModal(call, 'llamada', true)}
                        style={{
                          padding: '0.65rem 0.55rem',
                          borderRadius: '10px',
                          border: '1px solid rgba(56, 189, 248, 0.5)',
                          background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                          color: '#fff',
                          fontWeight: '800',
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        📞 Llamar Ahora
                      </button>

                      <button
                        type="button"
                        onClick={() => openOutcomeAndCallModal(call, 'whatsapp', true)}
                        style={{
                          padding: '0.65rem 0.55rem',
                          borderRadius: '10px',
                          border: '1px solid rgba(34, 197, 94, 0.5)',
                          background: 'linear-gradient(135deg, #16a34a 0%, #059669 100%)',
                          color: '#fff',
                          fontWeight: '800',
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        💬 Escribir WhatsApp
                      </button>

                      <a
                        href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hola ${clientName}, te saluda ${currentUser.name} de IA Condo. Preparamos el Demo Personalizado de *${call.condoName || 'tu condominio'}* (${numericUnits} viviendas${reservableAreas ? `, Áreas: ${reservableAreas}` : ''}):\n\n🔗 ${personalizedDemoUrl}\n🔑 Usuario: DEMO | Clave: IACondo*2026!\n\nRecuerda que puedes activarlo GRATIS para siempre y disfrutar 30 días de todas las funciones IA Premium de regalo.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => {
                          handleUpdateCall(callId, {
                            newActivity: {
                              type: 'demo',
                              actor: currentUser.name,
                              text: `✨ Demo Personalizado (${call.condoName}, ${numericUnits} viv.) enviado por WhatsApp a ${clientName}.`
                            }
                          });
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          padding: '0.65rem 0.55rem',
                          borderRadius: '10px',
                          background: 'rgba(192, 132, 252, 0.22)',
                          color: '#e9d5ff',
                          border: '1px solid rgba(192, 132, 252, 0.5)',
                          textDecoration: 'none',
                          fontWeight: '800',
                          fontSize: '0.76rem'
                        }}
                      >
                        ✨ Enviar Demo WhatsApp
                      </a>

                      <a
                        href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hola ${clientName}, para que no tengas que transcribir nada a mano en *${call.condoName || 'tu condominio'}*, nuestros Agentes de IA cargan tus Excels, extractos bancarios y propietarios en segundos (100% gratis) y te activan 30 días de IA Premium de regalo:\n\n🤖 Subir archivos o activar aquí: ${directAiLoadUrl}\n\nTambién puedes responderme por aquí mismo con tus archivos y lo dejamos listo hoy.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => {
                          handleUpdateCall(callId, {
                            status: ['pendiente', 'nuevo', 'contactado', 'visita_demo'].includes(call.status || 'pendiente')
                              ? 'carga_ia'
                              : call.status,
                            newActivity: {
                              type: 'carga_ia',
                              actor: currentUser.name,
                              text: `🤖 Invitación de Alta Gratis + Carga Masiva con IA enviada por WhatsApp a ${clientName}.`
                            }
                          });
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          padding: '0.65rem 0.55rem',
                          borderRadius: '10px',
                          background: 'rgba(45, 212, 191, 0.18)',
                          color: '#5eead4',
                          border: '1px solid rgba(45, 212, 191, 0.48)',
                          textDecoration: 'none',
                          fontWeight: '800',
                          fontSize: '0.75rem'
                        }}
                      >
                        🤖 Invitar Carga IA Gratis
                      </a>

                      <a
                        href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hola ${clientName}, te escribimos de IA Condo respecto a *${call.condoName || 'tu condominio'}*. Queremos asegurarnos de que tu comunidad mantenga activas todas sus funciones de Inteligencia Artificial (Agente de WhatsApp 24/7 para vecinos, Conciliación Bancaria IA por casa, Alertas de Garita en vivo y Respaldo de 5 años). ¿Te parece si revisamos hoy el Plan IA ideal para la Junta?`)}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => {
                          handleUpdateCall(callId, {
                            newActivity: {
                              type: 'cierre_premium',
                              actor: currentUser.name,
                              text: `💎 Propuesta de activación / cierre de Plan IA Premium enviada por WhatsApp a ${clientName}.`
                            }
                          });
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          padding: '0.65rem 0.55rem',
                          borderRadius: '10px',
                          background: 'rgba(16, 185, 129, 0.2)',
                          color: '#6ee7b7',
                          border: '1px solid rgba(16, 185, 129, 0.5)',
                          textDecoration: 'none',
                          fontWeight: '800',
                          fontSize: '0.75rem'
                        }}
                      >
                        💎 Cierre Plan Premium
                      </a>

                      <button
                        type="button"
                        onClick={() => handleQuickNoAnswer(call)}
                        style={{
                          padding: '0.65rem 0.55rem',
                          borderRadius: '10px',
                          border: '1px solid rgba(239, 68, 68, 0.5)',
                          background: 'rgba(239, 68, 68, 0.16)',
                          color: '#fca5a5',
                          fontWeight: '800',
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        📵 No Contestó
                      </button>

                      <button
                        type="button"
                        onClick={() => openOutcomeAndCallModal(call, 'llamada', false)}
                        style={{
                          padding: '0.65rem 0.55rem',
                          borderRadius: '10px',
                          border: '1px solid rgba(245, 158, 11, 0.55)',
                          background: 'rgba(245, 158, 11, 0.2)',
                          color: '#fde68a',
                          fontWeight: '800',
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        ✅ Resultado / Agendar
                      </button>
                    </div>

                    {/* MOTOR PLG DE INSTALACIÓN Y CONVERSIÓN A PREMIUM (RELOJ 30D + 4 ANCLAS IA + MRR) */}
                    <div style={{
                      padding: '0.8rem',
                      borderRadius: '12px',
                      background: 'rgba(6, 13, 24, 0.85)',
                      border: '1px solid rgba(192, 132, 252, 0.3)',
                      display: 'grid',
                      gap: '0.65rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#e9d5ff' }}>
                          🚀 Termómetro de Instalación y Conversión a Plan IA Premium ({adoptionCount}/4 Anclas IA activadas)
                        </div>
                        {!trialInfo ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateCall(
                                callId,
                                {
                                  status: 'prueba_ia_30d',
                                  installedAt: new Date().toISOString(),
                                  trialStartedAt: new Date().toISOString(),
                                  newActivity: {
                                    type: 'instalacion',
                                    actor: currentUser.name,
                                    text: '🎁 Condominio instalado gratis + Reloj de 30 días con funciones IA Premium iniciado.'
                                  }
                                },
                                '🎁 ¡Condominio instalado! Reloj de 30 días de IA Premium activado'
                              )
                            }
                            style={{
                              padding: '0.32rem 0.7rem',
                              borderRadius: '8px',
                              border: '1px solid rgba(192, 132, 252, 0.55)',
                              background: 'rgba(168, 85, 247, 0.22)',
                              color: '#f3e8ff',
                              fontSize: '0.72rem',
                              fontWeight: '800',
                              cursor: 'pointer'
                            }}
                          >
                            🎁 Marcar Instalado + Iniciar 30d IA Gratis
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.73rem', fontWeight: '800', color: trialInfo.color }}>
                            {trialInfo.badge}
                          </span>
                        )}
                      </div>

                      {trialInfo && (
                        <div
                          role="progressbar"
                          aria-label="Avance de los 30 días de prueba IA Premium"
                          aria-valuenow={trialInfo.progressPct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          style={{
                            inlineSize: '100%',
                            blockSize: '8px',
                            borderRadius: '999px',
                            background: 'rgba(30, 41, 59, 0.9)',
                            overflow: 'hidden'
                          }}
                        >
                          <div
                            style={{
                              inlineSize: `${trialInfo.progressPct}%`,
                              blockSize: '100%',
                              borderRadius: '999px',
                              background: trialInfo.isPremium
                                ? 'linear-gradient(90deg, #10b981, #34d399)'
                                : trialInfo.isExpiredTrial
                                ? 'linear-gradient(90deg, #ef4444, #f97316)'
                                : trialInfo.isClosingWindow
                                ? 'linear-gradient(90deg, #f59e0b, #eab308)'
                                : 'linear-gradient(90deg, #8b5cf6, #0ea5e9)'
                            }}
                          />
                        </div>
                      )}

                      {/* 4 Anclas de Valor IA ("Aha! Moments" que llevan a pagar el Plan Premium) */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 165px), 1fr))',
                        gap: '0.4rem'
                      }}>
                        {AI_ADOPTION_MILESTONES.map(m => {
                          const checked = Boolean(call.aiAdoptionChecks && call.aiAdoptionChecks[m.key]);
                          return (
                            <button
                              key={m.key}
                              type="button"
                              onClick={() =>
                                handleUpdateCall(
                                  callId,
                                  {
                                    aiAdoptionChecks: {
                                      ...(call.aiAdoptionChecks || {}),
                                      [m.key]: !checked
                                    },
                                    newActivity: {
                                      type: 'adopcion_ia',
                                      actor: currentUser.name,
                                      text: `${!checked ? '✅ Activó/Probó' : '↩️ Desmarcó'} ancla IA: ${m.label}`
                                    }
                                  },
                                  `${!checked ? '✅ Ancla IA marcada' : '↩️ Ancla IA actualizada'}: ${m.label}`
                                )
                              }
                              style={{
                                padding: '0.42rem 0.55rem',
                                borderRadius: '8px',
                                border: checked ? '1px solid rgba(16, 185, 129, 0.55)' : '1px solid rgba(148, 163, 184, 0.22)',
                                background: checked ? 'rgba(16, 185, 129, 0.16)' : 'rgba(15, 23, 42, 0.8)',
                                color: checked ? '#6ee7b7' : '#94a3b8',
                                fontSize: '0.72rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.35rem'
                              }}
                            >
                              <span>{checked ? '✅' : '⬜'}</span>
                              <span>{m.icon} {m.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Resumen puntual del caso */}
                    <div style={{
                      padding: '0.7rem 0.85rem',
                      background: 'rgba(6, 13, 24, 0.75)',
                      borderRadius: '10px',
                      borderInlineStart: '3px solid #0ea5e9',
                      fontSize: '0.8rem',
                      color: '#e2e8f0',
                      lineHeight: 1.45,
                      overflowWrap: 'anywhere'
                    }}>
                      <strong style={{ color: '#38bdf8' }}>📋 Resumen Consultivo:</strong> {summary}
                    </div>

                    {/* Selectores rápidos: Etapa del Túnel, Rol Comunidad, Plan Objetivo, MRR, Agente y Acceso */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 165px), 1fr))',
                      gap: '0.55rem'
                    }}>
                      <div>
                        <label htmlFor={`status-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
                          Etapa en el Túnel de Conversión
                        </label>
                        <select
                          id={`status-${callId}`}
                          name="status"
                          value={call.status || 'pendiente'}
                          onChange={e => handleUpdateCall(callId, {
                            status: e.target.value,
                            newActivity: {
                              type: 'fase',
                              actor: currentUser.name,
                              text: `Cambio de etapa a: ${CALL_STATUS_LABELS[e.target.value]?.label || e.target.value}`
                            }
                          })}
                          style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.76rem' }}
                        >
                          <option value="pendiente">1. Lead / Diagnóstico Sofía</option>
                          <option value="visita_demo">2. Demo Personalizado / Puente Junta</option>
                          <option value="carga_ia">3. Carga IA / Alta Gratis en Curso</option>
                          <option value="prueba_ia_30d">4. Instalado • 30d IA Gratis</option>
                          <option value="cierre_premium">5. Cierre Plan IA Premium (Junta)</option>
                          <option value="premium_pagado">6. 💎 Plan IA Premium Pagado</option>
                          <option value="activo_plan_gratis">7. 🌱 Plan Gratis ($0 • Upsell IA)</option>
                          <option value="perdido">8. Descartado / Inactivo</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor={`role-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
                          Rol en la Comunidad
                        </label>
                        <select
                          id={`role-${callId}`}
                          name="communityRole"
                          value={isNeighborBridge ? 'vecino' : 'junta'}
                          onChange={e =>
                            handleUpdateCall(callId, {
                              communityRole: e.target.value,
                              wantsBoardReferral: e.target.value === 'vecino'
                            })
                          }
                          style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#0f172a', color: '#7dd3fc', border: '1px solid rgba(56,189,248,0.3)', fontSize: '0.76rem', fontWeight: '600' }}
                        >
                          <option value="junta">🏛️ Junta Directiva / Admin</option>
                          <option value="vecino">🏡 Vecino (Puente a Junta)</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor={`plan-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
                          Plan Premium Objetivo
                        </label>
                        <select
                          id={`plan-${callId}`}
                          name="targetPlan"
                          value={
                            ['free', 'basic', 'pro', 'enterprise', 'user_b2c_ia'].includes(call.targetPlan)
                              ? call.targetPlan
                              : call.targetPlan === 'plan_gratis_base'
                              ? 'free'
                              : call.targetPlan === 'ia_comunidad'
                              ? 'basic'
                              : call.targetPlan === 'ia_enterprise'
                              ? 'enterprise'
                              : 'pro'
                          }
                          onChange={e => handleUpdateCall(callId, { targetPlan: e.target.value })}
                          style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#0f172a', color: '#c084fc', border: '1px solid rgba(192,132,252,0.35)', fontSize: '0.75rem', fontWeight: '600' }}
                        >
                          {PREMIUM_PLAN_OPTIONS.map(p => (
                            <option key={p.id} value={p.id}>{p.label}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor={`mrr-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
                          MRR Plan ($ USD/mes)
                        </label>
                        <div style={{ display: 'flex', gap: '0.3rem' }}>
                          <input
                            id={`mrr-${callId}`}
                            type="number"
                            min="0"
                            step="1"
                            placeholder="Ej. 45"
                            value={currentMrrDraft}
                            onChange={e => setMrrDraftByLead({ ...mrrDraftByLead, [callId]: e.target.value })}
                            style={{ flex: 1, minInlineSize: 0, padding: '0.43rem 0.5rem', borderRadius: '8px', background: '#0f172a', color: '#34d399', border: '1px solid rgba(16,185,129,0.35)', fontSize: '0.78rem', fontWeight: '700' }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateCall(
                                callId,
                                { estimatedMonthlyFeeUsd: Number(currentMrrDraft) || 0 },
                                `💰 MRR actualizado a $${Number(currentMrrDraft) || 0} USD/mes`
                              )
                            }
                            style={{ padding: '0.42rem 0.6rem', borderRadius: '8px', background: 'rgba(16,185,129,0.2)', color: '#34d399', border: '1px solid rgba(16,185,129,0.4)', fontSize: '0.74rem', fontWeight: '800', cursor: 'pointer' }}
                          >
                            💾
                          </button>
                        </div>
                      </div>

                      {isExecutiveRole && (
                        <div>
                          <label htmlFor={`agent-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
                            Agente Asignado
                          </label>
                          <select
                            id={`agent-${callId}`}
                            name="assignedAgentEmail"
                            value={call.assignedAgentEmail || 'alejandrosaezh@iacondo.com'}
                            onChange={e => {
                              const found = users.find(u => u.email === e.target.value);
                              const newName = found ? found.name : e.target.value;
                              handleUpdateCall(callId, {
                                assignedAgentId: found?.id || '',
                                assignedAgentEmail: e.target.value,
                                assignedAgentName: newName,
                                newActivity: {
                                  type: 'asignacion',
                                  actor: currentUser.name,
                                  text: `Lead reasignado a: ${newName}`
                                }
                              });
                            }}
                            style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.76rem' }}
                          >
                            {users.map(u => (
                              <option key={u.id || u._id || u.email} value={u.email}>
                                {u.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label htmlFor={`access-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
                          Control de Acceso (Demo)
                        </label>
                        <select
                          id={`access-${callId}`}
                          name="hasAccessControl"
                          value={call.hasAccessControl || 'Sí (Portón / Garita)'}
                          onChange={e => handleUpdateCall(callId, { hasAccessControl: e.target.value })}
                          style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#0f172a', color: '#4ade80', border: '1px solid rgba(74, 222, 128, 0.35)', fontSize: '0.76rem', fontWeight: '600' }}
                        >
                          <option value="Sí (Portón / Garita)">✅ Con Portón / Garita</option>
                          <option value="No">❌ Sin Control de Acceso</option>
                        </select>
                      </div>
                    </div>

                    {/* Historial y Transcripciones desplegable para no saturar la pantalla */}
                    <details style={{
                      background: 'rgba(6, 13, 24, 0.75)',
                      borderRadius: '10px',
                      border: '1px solid rgba(148, 163, 184, 0.18)',
                      padding: '0.6rem 0.8rem'
                    }}>
                      <summary style={{ cursor: 'pointer', fontSize: '0.76rem', fontWeight: '700', color: '#94a3b8' }}>
                        🕒 Ver Bitácora, Transcripciones IA y Opciones ({logs.length + transcripts.length})
                      </summary>
                      <div style={{ marginBlockStart: '0.65rem', display: 'grid', gap: '0.6rem' }}>
                        {transcripts.length > 0 && (
                          <div style={{ display: 'grid', gap: '0.4rem', padding: '0.6rem', background: 'rgba(88, 28, 135, 0.18)', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#e9d5ff' }}>
                              🎙️ Resúmenes de Llamadas ({transcripts.length}):
                            </div>
                            {transcripts.slice().reverse().map((tr, idx) => (
                              <div key={tr.id || idx} style={{ fontSize: '0.74rem', color: '#f8fafc', overflowWrap: 'anywhere' }}>
                                <strong>{tr.agentName || tr.actor || 'Agente'}:</strong> {tr.aiSummary || tr.summary || tr.transcript}
                              </div>
                            ))}
                          </div>
                        )}

                        <div style={{ maxBlockSize: '150px', overflowY: 'auto', display: 'grid', gap: '0.35rem' }}>
                          {logs.slice().reverse().map((entry, idx) => (
                            <div key={idx} style={{ fontSize: '0.73rem', paddingBlockEnd: '0.3rem', borderBlockEnd: '1px dashed rgba(148,163,184,0.12)', overflowWrap: 'anywhere' }}>
                              <span style={{ color: '#38bdf8', fontWeight: '700' }}>{entry.author || entry.actor || 'IA Condo'}: </span>
                              <span style={{ color: '#cbd5e1' }}>{entry.text}</span>
                            </div>
                          ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', paddingBlockStart: '0.3rem' }}>
                          <a
                            href={personalizedDemoUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: '#c084fc', fontSize: '0.74rem', fontWeight: '700', textDecoration: 'underline' }}
                          >
                            🎮 Probar Demo de {call.condoName || 'este Condominio'} ↗
                          </a>
                          {!isAgentAppMode && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCall(callId)}
                              style={{
                                padding: '0.35rem 0.7rem',
                                borderRadius: '6px',
                                background: 'rgba(239, 68, 68, 0.12)',
                                color: '#fca5a5',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                fontWeight: '700',
                                fontSize: '0.72rem',
                                cursor: 'pointer'
                              }}
                            >
                              🗑️ Eliminar Lead
                            </button>
                          )}
                        </div>
                      </div>
                    </details>
                  </div>
                );
              })()}
            </div>

            {/* 2. SI ES MODO CEO: RESUMEN DE CONVERSIÓN PLG -> PLAN PREMIUM Y FILTRO DE EQUIPO */}
            {!isAgentAppMode && (() => {
              const captacionCount = salesCalls.filter(c => ['pendiente', 'nuevo', 'contactado', 'visita_demo'].includes(c.status || 'pendiente')).length;
              const porInstalarCount = salesCalls.filter(c => ['carga_ia', 'implementacion'].includes(c.status)).length;
              const enPruebaLeads = salesCalls.filter(c => ['prueba_ia_30d', 'trial_activo', 'cierre_premium', 'cotizacion', 'demo_realizada', 'en_espera'].includes(c.status));
              const expiringSoonCount = enPruebaLeads.filter(c => {
                const t = getTrialStatusInfo(c);
                return t && (t.isClosingWindow || t.isExpiredTrial);
              }).length;
              const planGratisCount = salesCalls.filter(c => ['activo_plan_gratis', 'plan_gratis'].includes(c.status)).length;
              const premiumPagadosLeads = salesCalls.filter(c => ['premium_pagado', 'afiliado', 'ganado'].includes(c.status));
              const totalInstalledCount = enPruebaLeads.length + planGratisCount + premiumPagadosLeads.length;
              const paidConvPct = totalInstalledCount > 0 ? Math.round((premiumPagadosLeads.length / totalInstalledCount) * 100) : 0;
              const activeMrrUsd = premiumPagadosLeads.reduce((sum, c) => sum + (Number(c.estimatedMonthlyFeeUsd) || 0), 0);
              const trialPipelineMrrUsd = enPruebaLeads.reduce((sum, c) => sum + (Number(c.estimatedMonthlyFeeUsd) || 0), 0);

              return (
                <div style={{
                  background: 'rgba(15, 23, 42, 0.88)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  borderRadius: '14px',
                  padding: '0.85rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  maxInlineSize: '100%',
                  boxSizing: 'border-box'
                }}>
                  {/* Indicadores Globales de Instalación Gratis y Conversión a Planes Premium */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 155px), 1fr))',
                    gap: '0.5rem'
                  }}>
                    <div style={{ background: 'rgba(6, 13, 24, 0.85)', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(245, 158, 11, 0.28)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#fbbf24', fontWeight: '800' }}>📥 CAPTACIÓN Y DEMOS</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff' }}>{captacionCount}</div>
                      <div style={{ fontSize: '0.67rem', color: '#94a3b8' }}>de {salesCalls.length} leads totales</div>
                    </div>

                    <div style={{ background: 'rgba(45, 212, 191, 0.1)', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(45, 212, 191, 0.35)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#5eead4', fontWeight: '800' }}>🤖 POR INSTALAR (CARGA IA)</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#2dd4bf' }}>{porInstalarCount}</div>
                      <div style={{ fontSize: '0.67rem', color: '#94a3b8' }}>Subiendo Excels / Alta Gratis</div>
                    </div>

                    <div style={{ background: 'rgba(192, 132, 252, 0.12)', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(192, 132, 252, 0.35)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#e9d5ff', fontWeight: '800' }}>🎁 EN PRUEBA 30D IA</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#c084fc' }}>{enPruebaLeads.length}</div>
                      <div style={{ fontSize: '0.67rem', color: expiringSoonCount > 0 ? '#fca5a5' : '#94a3b8', fontWeight: expiringSoonCount > 0 ? '700' : '500' }}>
                        {expiringSoonCount > 0 ? `🔥 ${expiringSoonCount} por cerrar (<=7d)` : 'Reloj 30 días activo'}
                      </div>
                    </div>

                    <div style={{ background: 'rgba(96, 165, 250, 0.12)', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(96, 165, 250, 0.32)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#93c5fd', fontWeight: '800' }}>🌱 PLAN GRATIS (UPSELL)</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#60a5fa' }}>{planGratisCount}</div>
                      <div style={{ fontSize: '0.67rem', color: '#94a3b8' }}>Instalados $0 • Reactivar IA</div>
                    </div>

                    <div style={{ background: 'rgba(16, 185, 129, 0.14)', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.4)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#6ee7b7', fontWeight: '800' }}>💎 PREMIUM PAGADOS</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#34d399' }}>{premiumPagadosLeads.length}</div>
                      <div style={{ fontSize: '0.67rem', color: '#a7f3d0' }}>
                        {totalInstalledCount > 0 ? `${paidConvPct}% de ${totalInstalledCount} instalados` : 'Meta: convertir pruebas 30d'}
                      </div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(14, 165, 233, 0.16))', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(56, 189, 248, 0.4)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#38bdf8', fontWeight: '800' }}>💰 MRR SUSCRIPCIONES IA</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#4ade80' }}>${activeMrrUsd}/mes</div>
                      <div style={{ fontSize: '0.67rem', color: '#bae6fd' }}>+${trialPipelineMrrUsd}/mes en prueba/cierre</div>
                    </div>
                  </div>

                  {/* Filtros de Agente, Zona y Búsqueda para el CEO */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontWeight: '700' }}>Filtrar por Agente:</span>
                    <button
                      type="button"
                      onClick={() => setAgentFilter('todos')}
                      style={{
                        padding: '0.3rem 0.65rem',
                        borderRadius: '999px',
                        border: agentFilter === 'todos' ? '1px solid #0ea5e9' : '1px solid rgba(148,163,184,0.25)',
                        background: agentFilter === 'todos' ? 'rgba(14, 165, 233, 0.22)' : 'rgba(6, 13, 24, 0.7)',
                        color: agentFilter === 'todos' ? '#fff' : '#cbd5e1',
                        fontSize: '0.73rem',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >
                      Toda la Empresa ({salesCalls.length})
                    </button>
                    {users.map(u => {
                      const count = salesCalls.filter(c => doesLeadBelongToAgent(c, u)).length;
                      const isFiltered = agentFilter === u.email;
                      return (
                        <button
                          key={u.id || u._id || u.email}
                          type="button"
                          onClick={() => setAgentFilter(isFiltered ? 'todos' : u.email)}
                          style={{
                            padding: '0.3rem 0.65rem',
                            borderRadius: '999px',
                            border: isFiltered ? '1px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.2)',
                            background: isFiltered ? 'rgba(56, 189, 248, 0.2)' : 'rgba(6, 13, 24, 0.7)',
                            color: isFiltered ? '#fff' : '#cbd5e1',
                            fontSize: '0.73rem',
                            fontWeight: '700',
                            cursor: 'pointer'
                          }}
                        >
                          {u.name.split(' ')[0]} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                      type="search"
                      aria-label="Buscar condominio, contacto o ciudad"
                      placeholder="🔍 Buscar condominio, contacto o ciudad..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      style={{
                        flex: '1 1 180px',
                        minInlineSize: 0,
                        padding: '0.42rem 0.7rem',
                        borderRadius: '8px',
                        background: '#0f172a',
                        color: '#fff',
                        border: '1px solid rgba(148, 163, 184, 0.3)',
                        fontSize: '0.78rem'
                      }}
                    />

                    <select
                      aria-label="Filtrar por Zona del País"
                      value={zoneFilter}
                      onChange={e => setZoneFilter(e.target.value)}
                      style={{
                        flex: '1 1 160px',
                        minInlineSize: 0,
                        padding: '0.42rem 0.65rem',
                        borderRadius: '8px',
                        background: '#0f172a',
                        color: '#38bdf8',
                        border: '1px solid rgba(56, 189, 248, 0.35)',
                        fontSize: '0.76rem',
                        fontWeight: '700'
                      }}
                    >
                      <option value="todas">🇻🇪 Todas las Zonas</option>
                      {VENEZUELA_ZONES.map(z => (
                        <option key={z.id} value={z.id}>{z.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })()}

            {/* 3. PANTALLA DE SEGUIMIENTO: URGENCIAS DE INSTALACIÓN / CIERRE PREMIUM Y PRÓXIMOS EVENTOS */}
            {(!isAgentAppMode || agentAppTab === 'pendientes') && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                gap: '0.85rem',
                maxInlineSize: '100%'
              }}>
                {/* COLUMNA A: URGENCIAS DE CONVERSIÓN (PRUEBAS 30D POR VENCER, CARGA IA PENDIENTE, PUENTE A JUNTA Y NO CONTESTADOS) */}
                <div style={{
                  background: 'rgba(15, 23, 42, 0.92)',
                  border: urgentPendingLeads.length > 0 ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid rgba(148, 163, 184, 0.2)',
                  borderRadius: '14px',
                  padding: '0.9rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  minInlineSize: 0
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', borderBlockEnd: '1px solid rgba(245, 158, 11, 0.25)', paddingBlockEnd: '0.45rem' }}>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: '800', color: '#fbbf24' }}>
                        🔥 Prioridades Hoy: Instalar Gratis y Cerrar Planes Premium
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#94a3b8' }}>
                        Prioriza pruebas de 30 días por vencer (&lt;=7d), cargas con IA pendientes, puentes a Junta y reintentos.
                      </div>
                    </div>
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      background: urgentPendingLeads.length > 0 ? 'rgba(239, 68, 68, 0.22)' : 'rgba(74, 222, 128, 0.18)',
                      color: urgentPendingLeads.length > 0 ? '#fca5a5' : '#4ade80',
                      fontSize: '0.78rem',
                      fontWeight: '800'
                    }}>
                      {urgentPendingLeads.length}
                    </span>
                  </div>

                  {urgentPendingLeads.length === 0 ? (
                    <div style={{ padding: '1rem', textAlign: 'center', color: '#4ade80', fontSize: '0.78rem', fontWeight: '600', background: 'rgba(74, 222, 128, 0.06)', borderRadius: '10px' }}>
                      ✅ ¡Al día! No tienes pruebas de 30 días venciendo sin atender ni leads pendientes en este momento.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: '0.6rem', maxBlockSize: '440px', overflowY: 'auto' }}>
                      {urgentPendingLeads.map(({ call: item, meta }) => {
                        const cid = item.id || item._id;
                        const cPhone = String(item.clientPhone || item.phone || '').replace(/[^0-9]/g, '');
                        const st = CALL_STATUS_LABELS[item.status || 'pendiente'] || CALL_STATUS_LABELS.pendiente;
                        const rawUnitsStr = String(item.units || 'Por confirmar');
                        const compactUnitsLabel = /casa|apto|apartamento|vivienda|unid/i.test(rawUnitsStr)
                          ? rawUnitsStr
                          : `${rawUnitsStr} viv.`;

                        return (
                          <div
                            key={cid}
                            onClick={() => handleSelectLeadFromTunnel(cid)}
                            style={{
                              background: 'rgba(6, 13, 24, 0.92)',
                              border: `1px solid ${meta.borderColor}`,
                              borderRadius: '10px',
                              padding: '0.75rem',
                              display: 'grid',
                              gap: '0.35rem',
                              cursor: 'pointer',
                              minInlineSize: 0
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.3rem' }}>
                              <span style={{ fontSize: '0.68rem', fontWeight: '800', padding: '0.15rem 0.5rem', borderRadius: '999px', background: meta.badgeBg, color: meta.badgeColor }}>
                                {meta.reasonBadge}
                              </span>
                              <span style={{ fontSize: '0.66rem', fontWeight: '700', padding: '0.12rem 0.45rem', borderRadius: '999px', background: st.bg, color: st.color }}>
                                {st.label}
                              </span>
                            </div>

                            <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#fff', overflowWrap: 'anywhere' }}>
                              🏢 {item.condoName || 'Condominio'} ({compactUnitsLabel} • {item.city || 'Venezuela'})
                            </div>

                            <div style={{ fontSize: '0.76rem', color: '#cbd5e1', overflowWrap: 'anywhere' }}>
                              👤 {item.clientName || 'Interesado'} {cPhone ? `• 📞 +${cPhone}` : ''}
                              {!isAgentAppMode && item.assignedAgentName ? ` • 👨‍💼 ${item.assignedAgentName}` : ''}
                            </div>

                            <div style={{ fontSize: '0.73rem', color: '#fde68a', background: 'rgba(245, 158, 11, 0.1)', padding: '0.3rem 0.5rem', borderRadius: '6px', overflowWrap: 'anywhere' }}>
                              📌 <strong>Siguiente acción:</strong> {(item.nextTask || item.callTimeLabel || 'Mostrar Demo e invitar a Alta Gratis + 30d IA').replace(/\(https?:\/\/[^)]+\)/g, '')}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 105px), 1fr))', gap: '0.35rem', marginBlockStart: '0.2rem' }}>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'llamada', true);
                                }}
                                style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid rgba(56,189,248,0.45)', background: 'rgba(2, 132, 199, 0.25)', color: '#38bdf8', fontSize: '0.72rem', fontWeight: '800', cursor: 'pointer' }}
                              >
                                📞 Llamar
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'whatsapp', true);
                                }}
                                style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid rgba(74,222,128,0.45)', background: 'rgba(22, 163, 74, 0.22)', color: '#4ade80', fontSize: '0.72rem', fontWeight: '800', cursor: 'pointer' }}
                              >
                                💬 WhatsApp
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  handleQuickNoAnswer(item);
                                }}
                                style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                              >
                                📵 No contestó
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'llamada', false);
                                }}
                                style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid rgba(245,158,11,0.45)', background: 'rgba(245, 158, 11, 0.18)', color: '#fde68a', fontSize: '0.71rem', fontWeight: '800', cursor: 'pointer' }}
                              >
                                ✅ Resultado
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* COLUMNA B: PRÓXIMOS SEGUIMIENTOS DE PRUEBA 30D Y CIERRES PROGRAMADOS */}
                <div style={{
                  background: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '14px',
                  padding: '0.9rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  minInlineSize: 0
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', borderBlockEnd: '1px solid rgba(56, 189, 248, 0.2)', paddingBlockEnd: '0.45rem' }}>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: '800', color: '#38bdf8' }}>
                        📅 Agenda de Demos, Onboarding IA y Cierres con Juntas
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#94a3b8' }}>
                        Acompañamiento durante los 30 días de IA gratis y reuniones de aprobación del Plan Premium.
                      </div>
                    </div>
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      background: 'rgba(56, 189, 248, 0.18)',
                      color: '#38bdf8',
                      fontSize: '0.78rem',
                      fontWeight: '800'
                    }}>
                      {upcomingScheduledLeads.length}
                    </span>
                  </div>

                  {upcomingScheduledLeads.length === 0 ? (
                    <div style={{ padding: '1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.76rem', background: 'rgba(6, 13, 24, 0.5)', borderRadius: '10px' }}>
                      📅 No hay eventos futuros programados. Cuando agendes un seguimiento de prueba 30d o reunión con Junta, aparecerá aquí ordenado por fecha.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: '0.6rem', maxBlockSize: '440px', overflowY: 'auto' }}>
                      {upcomingScheduledLeads.map(({ call: item }) => {
                        const cid = item.id || item._id;
                        const cPhone = String(item.clientPhone || item.phone || '').replace(/[^0-9]/g, '');
                        const st = CALL_STATUS_LABELS[item.status || 'pendiente'] || CALL_STATUS_LABELS.pendiente;
                        const trialMeta = getTrialStatusInfo(item);
                        return (
                          <div
                            key={cid}
                            onClick={() => handleSelectLeadFromTunnel(cid)}
                            style={{
                              background: 'rgba(6, 13, 24, 0.88)',
                              border: '1px solid rgba(56, 189, 248, 0.28)',
                              borderRadius: '10px',
                              padding: '0.72rem',
                              display: 'grid',
                              gap: '0.32rem',
                              cursor: 'pointer',
                              minInlineSize: 0
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.3rem' }}>
                              <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#38bdf8' }}>
                                🗓️ {item.callTimeLabel || 'Próximo seguimiento'}
                              </span>
                              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                {trialMeta && (
                                  <span style={{ fontSize: '0.64rem', fontWeight: '800', padding: '0.12rem 0.42rem', borderRadius: '999px', background: trialMeta.bg, color: trialMeta.color }}>
                                    {trialMeta.badge}
                                  </span>
                                )}
                                <span style={{ fontSize: '0.66rem', fontWeight: '700', padding: '0.12rem 0.45rem', borderRadius: '999px', background: st.bg, color: st.color }}>
                                  {st.label}
                                </span>
                              </div>
                            </div>

                            <div style={{ fontSize: '0.86rem', fontWeight: '800', color: '#fff', overflowWrap: 'anywhere' }}>
                              🏢 {item.condoName || 'Condominio'} ({item.city || 'Venezuela'})
                            </div>

                            <div style={{ fontSize: '0.74rem', color: '#cbd5e1', overflowWrap: 'anywhere' }}>
                              👤 {item.clientName || 'Interesado'} {cPhone ? `(+${cPhone})` : ''}
                              {!isAgentAppMode && item.assignedAgentName ? ` • 👨‍💼 ${item.assignedAgentName}` : ''}
                            </div>

                            {item.nextTask && (
                              <div style={{ fontSize: '0.72rem', color: '#94a3b8', overflowWrap: 'anywhere' }}>
                                📌 {item.nextTask.replace(/\(https?:\/\/[^)]+\)/g, '')}
                              </div>
                            )}

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.35rem', marginBlockStart: '0.2rem' }}>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'llamada', true);
                                }}
                                style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid rgba(56,189,248,0.4)', background: 'rgba(56,189,248,0.16)', color: '#38bdf8', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                              >
                                📞 Llamar
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'whatsapp', true);
                                }}
                                style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid rgba(74,222,128,0.4)', background: 'rgba(74,222,128,0.16)', color: '#4ade80', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                              >
                                💬 WhatsApp
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'llamada', false);
                                }}
                                style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.16)', color: '#fde68a', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                              >
                                ✅ Resultado
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. TÚNEL DE VENTAS PLG (7 ETAPAS): DE LEAD A INSTALACIÓN GRATIS -> PRUEBA 30D IA -> PLAN PREMIUM PAGADO */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBlockEnd: '0.6rem' }}>
                <div>
                  <h2 style={{ fontSize: '0.98rem', fontWeight: '800', margin: 0, color: '#e2e8f0' }}>
                    🚀 {isAgentAppMode ? 'Mi Túnel de Conversión: Instalar Gratis y Cerrar Planes Premium' : 'Túnel de Conversión IA Condo: De Lead a Instalación Gratis → Plan Premium Pagado'} ({filteredSalesCalls.length})
                  </h2>
                  <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginBlockStart: '0.15rem' }}>
                    Meta 1: Que cada comunidad se instale gratis (con Carga IA en segundos). Meta 2: Que viva los 30 días IA y pague su Plan Premium.
                  </div>
                </div>
                {isAgentAppMode && (
                  <input
                    type="search"
                    aria-label="Buscar en mis leads"
                    placeholder="🔍 Buscar en mis leads..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{
                      inlineSize: '100%',
                      maxInlineSize: '220px',
                      padding: '0.36rem 0.65rem',
                      borderRadius: '8px',
                      background: '#0f172a',
                      color: '#fff',
                      border: '1px solid rgba(148, 163, 184, 0.3)',
                      fontSize: '0.75rem'
                    }}
                  />
                )}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 205px), 1fr))',
                gap: '0.65rem',
                maxInlineSize: '100%'
              }}>
                {CRM_TUNNEL_COLUMNS.map(col => {
                  const colLeads = filteredSalesCalls.filter(c => col.match.includes(c.status || 'pendiente'));
                  const colMrr = colLeads.reduce((sum, c) => sum + (Number(c.estimatedMonthlyFeeUsd) || 0), 0);
                  return (
                    <div key={col.id} style={{
                      background: 'rgba(15, 23, 42, 0.88)',
                      border: `1px solid ${col.color}44`,
                      borderRadius: '12px',
                      padding: '0.72rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      minInlineSize: 0,
                      maxBlockSize: '540px',
                      overflowY: 'auto'
                    }}>
                      <div style={{ borderBlockEnd: `2px solid ${col.color}`, paddingBlockEnd: '0.4rem', display: 'grid', gap: '0.2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.3rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: col.color }}>{col.title}</span>
                          <span style={{ fontSize: '0.71rem', fontWeight: '800', padding: '0.08rem 0.45rem', borderRadius: '999px', background: col.bg, color: col.color }}>
                            {colLeads.length}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.65rem', color: '#94a3b8', lineHeight: 1.3 }}>
                          {col.goal}
                        </div>
                        {colMrr > 0 && (
                          <div style={{ fontSize: '0.66rem', fontWeight: '800', color: '#34d399' }}>
                            💵 ${colMrr}/mes en esta etapa
                          </div>
                        )}
                      </div>

                      {colLeads.length === 0 ? (
                        <div style={{ fontSize: '0.7rem', color: '#64748b', textAlign: 'center', padding: '0.4rem 0' }}>
                          Sin condominios en esta etapa
                        </div>
                      ) : (
                        colLeads.map(item => {
                          const cid = item.id || item._id;
                          const cPhone = String(item.clientPhone || item.phone || '').replace(/[^0-9]/g, '');
                          const isLeadSelected = selectedLeadId === cid;
                          const rawUnitsStr = String(item.units || 'Por confirmar');
                          const compactUnitsLabel = /casa|apto|apartamento|vivienda|unid/i.test(rawUnitsStr)
                            ? rawUnitsStr
                            : `${rawUnitsStr} viv.`;
                          const isNoAnswer = item.lastOutcomeType === 'no_contesto';
                          const isNeighbor = item.communityRole === 'vecino' || Boolean(item.wantsBoardReferral);
                          const trialInfo = getTrialStatusInfo(item);
                          const adoptionScore = getAiAdoptionCount(item);
                          const mrrVal = Number(item.estimatedMonthlyFeeUsd) || 0;

                          return (
                            <div
                              key={cid}
                              onClick={() => handleSelectLeadFromTunnel(cid)}
                              style={{
                                background: isLeadSelected ? 'rgba(14, 165, 233, 0.18)' : 'rgba(6, 13, 24, 0.88)',
                                border: isLeadSelected
                                  ? '2px solid #0ea5e9'
                                  : isNoAnswer
                                  ? '1px solid rgba(239, 68, 68, 0.5)'
                                  : trialInfo?.isClosingWindow || trialInfo?.isExpiredTrial
                                  ? '1px solid rgba(245, 158, 11, 0.55)'
                                  : '1px solid rgba(148, 163, 184, 0.25)',
                                borderRadius: '10px',
                                padding: '0.65rem',
                                display: 'grid',
                                gap: '0.28rem',
                                cursor: 'pointer',
                                minInlineSize: 0
                              }}
                            >
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                                {isNoAnswer && (
                                  <span style={{ fontSize: '0.62rem', fontWeight: '800', color: '#fca5a5', background: 'rgba(239, 68, 68, 0.18)', padding: '0.1rem 0.36rem', borderRadius: '4px' }}>
                                    🚨 Reintentar
                                  </span>
                                )}
                                <span style={{
                                  fontSize: '0.62rem',
                                  fontWeight: '700',
                                  color: isNeighbor ? '#7dd3fc' : '#6ee7b7',
                                  background: isNeighbor ? 'rgba(56, 189, 248, 0.15)' : 'rgba(16, 185, 129, 0.14)',
                                  padding: '0.1rem 0.36rem',
                                  borderRadius: '4px'
                                }}>
                                  {isNeighbor ? '🏡 Vecino → Junta' : '🏛️ Junta'}
                                </span>
                                {mrrVal > 0 && (
                                  <span style={{ fontSize: '0.62rem', fontWeight: '800', color: '#34d399', background: 'rgba(16, 185, 129, 0.16)', padding: '0.1rem 0.36rem', borderRadius: '4px' }}>
                                    ${mrrVal}/mes
                                  </span>
                                )}
                              </div>

                              {trialInfo && (
                                <div style={{
                                  fontSize: '0.64rem',
                                  fontWeight: '800',
                                  color: trialInfo.color,
                                  background: trialInfo.bg,
                                  padding: '0.15rem 0.42rem',
                                  borderRadius: '5px',
                                  overflowWrap: 'anywhere'
                                }}>
                                  {trialInfo.badge}
                                </div>
                              )}

                              <div style={{ fontSize: '0.83rem', fontWeight: '800', color: '#fff', overflowWrap: 'anywhere' }}>
                                🏢 {item.condoName || 'Condominio'}
                              </div>
                              <div style={{ fontSize: '0.71rem', color: '#38bdf8', fontWeight: '600', overflowWrap: 'anywhere' }}>
                                🏘️ {compactUnitsLabel} • 📍 {item.city || 'Venezuela'}
                              </div>
                              <div style={{ fontSize: '0.71rem', color: '#cbd5e1', overflowWrap: 'anywhere' }}>
                                👤 {item.clientName || 'Interesado'} {cPhone ? `(+${cPhone})` : ''}
                              </div>

                              {(adoptionScore > 0 || trialInfo) && (
                                <div style={{ fontSize: '0.66rem', color: adoptionScore >= 3 ? '#6ee7b7' : '#cbd5e1', fontWeight: '700' }}>
                                  ⚡ Adopción IA: {adoptionScore}/4 anclas probadas
                                </div>
                              )}

                              <div style={{ fontSize: '0.68rem', color: '#fbbf24', background: 'rgba(245, 158, 11, 0.1)', padding: '0.18rem 0.42rem', borderRadius: '6px', overflowWrap: 'anywhere' }}>
                                🕒 {item.callTimeLabel || 'Seguimiento activo'}
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.32rem', marginBlockStart: '0.2rem' }}>
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    openOutcomeAndCallModal(item, 'llamada', true);
                                  }}
                                  style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid rgba(56,189,248,0.4)', background: 'rgba(56,189,248,0.18)', color: '#38bdf8', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                                >
                                  📞 Llamar
                                </button>
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    openOutcomeAndCallModal(item, 'whatsapp', true);
                                  }}
                                  style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid rgba(74,222,128,0.4)', background: 'rgba(74,222,128,0.18)', color: '#4ade80', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                                >
                                  💬 WhatsApp
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 2: DEPARTAMENTO TÉCNICO (SOPORTE)
            =================================================================== */}
        {!isAgentAppMode && activeTab === 'soporte' && (
          <div>
            <div style={{ marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: '800', margin: 0 }}>
                🛠️ Departamento Técnico y Soporte — IA Condo
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '0.25rem 0 0 0' }}>
                Incidencias técnicas diagnosticadas por Amanda IA / Sofía IA y asignadas al Departamento de Soporte Técnico de IA Condo.
              </p>
            </div>

            {supportTickets.length === 0 ? (
              <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px dashed rgba(245, 158, 11, 0.3)', borderRadius: '16px', padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                ✅ No hay tickets técnicos pendientes. Cuando un condominio reporte una incidencia técnica por WhatsApp o Web, se asignará automáticamente aquí al Departamento Técnico.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                {supportTickets.map(ticket => {
                  const ticketId = ticket.id || ticket._id;
                  const cleanPhone = String(ticket.clientPhone || ticket.phone || '').replace(/[^0-9]/g, '');
                  return (
                    <div key={ticketId} style={{
                      background: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                      borderRadius: '16px',
                      padding: '1.5rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                        <span style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.76rem', fontWeight: '700', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                          🛠️ Ticket de Soporte Técnico
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                          Responsable Asignado: <strong style={{ color: '#fff' }}>{ticket.assignedAgentName || 'Departamento de Soporte IA Condo'}</strong>
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>
                        {ticket.condoName || 'Condominio'} — {ticket.clientName || ticket.contactName || 'Usuario'} (+{cleanPhone})
                      </h3>

                      <div style={{ padding: '0.9rem', background: 'rgba(6, 13, 24, 0.75)', borderRadius: '10px', borderLeft: '3px solid #f59e0b', marginBottom: '1rem', fontSize: '0.86rem', whiteSpace: 'pre-line' }}>
                        {ticket.executiveSummary || ticket.executiveBriefing}
                      </div>

                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <select
                          aria-label="Estado del Ticket"
                          value={ticket.status || 'pendiente'}
                          onChange={e => handleUpdateCall(ticketId, { status: e.target.value })}
                          style={{ padding: '0.55rem', borderRadius: '8px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                        >
                          <option value="pendiente">1. Ticket / Reporte Recibido</option>
                          <option value="diagnostico">2. En Diagnóstico Técnico</option>
                          <option value="en_revision">3. En Solución / Ajuste</option>
                          <option value="validacion">4. Validación con Condominio</option>
                          <option value="resuelto">5. Resuelto / Cerrado</option>
                        </select>
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ padding: '0.55rem 1rem', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', textDecoration: 'none', fontWeight: '700', fontSize: '0.83rem' }}
                        >
                          💬 Responder por WhatsApp
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ===================================================================
            TAB 3: CHATS DE WHATSAPP Y WEB EN VIVO
            =================================================================== */}
        {!isAgentAppMode && activeTab === 'chats' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1.25rem', maxHeight: '72vh', overflowY: 'auto' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginTop: 0, marginBottom: '1rem' }}>
                💬 Conversaciones WhatsApp (0422-2537239) y Web (iacondo.com)
              </h3>
              <div style={{ display: 'grid', gap: '0.65rem' }}>
                {sessions.map(s => {
                  const isSelected = selectedSession?._id === s._id;
                  const p = s.profile || {};
                  const lastHist = (s.history || []).slice(-1)[0];
                  return (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => setSelectedSession(s)}
                      style={{
                        textAlign: 'left',
                        padding: '0.9rem',
                        borderRadius: '12px',
                        border: isSelected ? '1px solid #0ea5e9' : '1px solid rgba(148, 163, 184, 0.15)',
                        background: isSelected ? 'rgba(14, 165, 233, 0.15)' : 'rgba(6, 13, 24, 0.65)',
                        color: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '700' }}>
                        <span>{s.senderName || p.name || s.pushName || s.senderPhone || s._id}</span>
                        <span style={{ color: '#38bdf8', fontSize: '0.75rem' }}>{p.condoName || (s.channel === 'web' ? '🌐 Web Chat' : '📱 WhatsApp')}</span>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                        📱 {s.senderPhone || s._id} {p.city ? `• 📍 ${p.city}` : ''} {p.units ? `• 🏘️ ${p.units} unid.` : ''}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#cbd5e1', marginTop: '0.4rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {lastHist?.text || ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1.25rem', maxHeight: '72vh', overflowY: 'auto' }}>
              {!selectedSession ? (
                <div style={{ color: '#94a3b8', textAlign: 'center', padding: '3rem 1rem' }}>
                  Selecciona una conversación a la izquierda para ver los datos recabados por Sofía IA y el historial completo de mensajes.
                </div>
              ) : (
                <div>
                  <div style={{ borderBottom: '1px solid rgba(148,163,184,0.2)', paddingBottom: '0.85rem', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800' }}>
                      {selectedSession.senderName || selectedSession.profile?.name || selectedSession.senderPhone || selectedSession._id}
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', fontSize: '0.8rem', color: '#cbd5e1', marginTop: '0.6rem' }}>
                      <div>🏢 <strong>Condominio:</strong> {selectedSession.profile?.condoName || 'Pendiente'}</div>
                      <div>📍 <strong>Ubicación:</strong> {selectedSession.profile?.city || 'Pendiente'}</div>
                      <div>🏘️ <strong>Unidades:</strong> {selectedSession.profile?.units || 'Pendiente'}</div>
                      <div>✉️ <strong>Correo:</strong> {selectedSession.profile?.email || 'Pendiente'}</div>
                      <div>🕒 <strong>Llamada:</strong> {selectedSession.scheduledCallInfo?.callTimeLabel || 'Pendiente'}</div>
                      <div>🎯 <strong>Área:</strong> {selectedSession.intent === 'support' ? 'Soporte Técnico' : 'Ventas / Información'}</div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {(selectedSession.history || []).map((msg, idx) => (
                      <div key={idx} style={{
                        alignSelf: msg.role === 'assistant' ? 'flex-end' : 'flex-start',
                        background: msg.role === 'assistant' ? 'rgba(14, 165, 233, 0.18)' : 'rgba(30, 41, 59, 0.9)',
                        border: msg.role === 'assistant' ? '1px solid rgba(14, 165, 233, 0.35)' : '1px solid rgba(148, 163, 184, 0.2)',
                        padding: '0.75rem 1rem',
                        borderRadius: '12px',
                        fontSize: '0.85rem',
                        lineHeight: '1.45'
                      }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: '700', color: msg.role === 'assistant' ? '#38bdf8' : '#94a3b8', marginBottom: '0.25rem' }}>
                          {msg.role === 'assistant' ? '🤖 Sofía IA (IA Condo)' : `👤 Cliente (${selectedSession.senderPhone || selectedSession._id})`}
                        </div>
                        <div style={{ whiteSpace: 'pre-line' }}>{msg.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 4: ORGANIGRAMA, ROLES, ZONAS ASIGNADAS (PASO 3) Y FUNCIONES
            =================================================================== */}
        {!isAgentAppMode && activeTab === 'usuarios' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '1.5rem' }}>
            {/* Listado del Organigrama, Zonas y Funciones */}
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: '800', marginTop: 0 }}>
                👥 Equipo Real de IA Condo y Asignación de Zonas Geográficas (Paso 3)
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                Aquí el CEO selecciona qué zonas del país atiende cada Agente Comercial y define las funciones de cada miembro del equipo.
              </p>

              <div style={{ display: 'grid', gap: '1rem' }}>
                {users.map(u => {
                  const rb = ROLE_LABELS[u.role] || ROLE_LABELS.ventas;
                  const userId = u.id || u._id;
                  const isActive = u.active !== false;
                  const uZones = Array.isArray(u.assignedZones) && u.assignedZones.length > 0
                    ? u.assignedZones
                    : ['gran_caracas', 'central', 'centro_occidental', 'zulia_andes', 'oriental', 'guayana', 'nacional'];
                  return (
                    <div key={userId} style={{
                      background: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(148, 163, 184, 0.22)',
                      borderRadius: '14px',
                      padding: '1.2rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ padding: '0.22rem 0.65rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: '700', background: rb.bg, color: rb.color }}>
                            {u.roleLabel || rb.label}
                          </span>
                          <h3 style={{ fontSize: '1.08rem', fontWeight: '800', margin: '0.45rem 0 0.25rem 0' }}>{u.name}</h3>
                          {u.functions && (
                            <div style={{
                              margin: '0.4rem 0 0.6rem 0',
                              padding: '0.55rem 0.75rem',
                              background: 'rgba(6, 13, 24, 0.7)',
                              borderRadius: '8px',
                              borderLeft: `3px solid ${rb.color}`,
                              fontSize: '0.79rem',
                              color: '#e2e8f0',
                              lineHeight: '1.4'
                            }}>
                              <strong>🎯 Funciones en la Cadena:</strong> {u.functions}
                            </div>
                          )}

                          {/* ZONAS ASIGNADAS A ESTE AGENTE */}
                          <div style={{ margin: '0.45rem 0', display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                            {VENEZUELA_ZONES.filter(z => uZones.includes(z.id)).map(z => (
                              <span key={z.id} style={{
                                padding: '0.18rem 0.55rem',
                                borderRadius: '6px',
                                background: 'rgba(56, 189, 248, 0.14)',
                                border: '1px solid rgba(56, 189, 248, 0.3)',
                                color: '#38bdf8',
                                fontSize: '0.71rem',
                                fontWeight: '700'
                              }}>
                                {z.label}
                              </span>
                            ))}
                          </div>

                          <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '0.35rem' }}>🔑 Acceso: <code>{u.email}</code></div>
                          <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>📅 Agenda (.ics): <code>{u.calendarEmail || u.email}</code> • 📱 Alertas Móvil: <code>{u.whatsappPhone || u.phone || 'Por configurar'}</code></div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', alignItems: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleUserDuty(u)}
                            style={{
                              padding: '0.38rem 0.75rem',
                              borderRadius: '999px',
                              border: 'none',
                              background: isActive ? 'rgba(74, 222, 128, 0.2)' : 'rgba(148, 163, 184, 0.2)',
                              color: isActive ? '#4ade80' : '#94a3b8',
                              fontWeight: '700',
                              fontSize: '0.74rem',
                              cursor: 'pointer'
                            }}
                          >
                            {isActive ? '🟢 En Guardia (Activo)' : '⏸️ Fuera de Guardia'}
                          </button>

                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              onClick={() => handleCeoSwitcherChange(`agent:${u.email}`)}
                              style={{ padding: '0.3rem 0.65rem', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.4)', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
                            >
                              📱 Ver como {u.name?.split(' ')[0] || 'Agente'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setUserForm({
                                id: userId,
                                name: u.name || '',
                                email: u.email || '',
                                password: '',
                                role: u.role || 'ventas',
                                roleLabel: u.roleLabel || '',
                                functions: u.functions || '',
                                whatsappPhone: u.whatsappPhone || u.phone || '',
                                calendarEmail: u.calendarEmail || u.email || '',
                                assignedZones: uZones,
                                active: isActive
                              })}
                              style={{ padding: '0.3rem 0.65rem', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: 'none', fontSize: '0.75rem', cursor: 'pointer' }}
                            >
                              ✏️ Editar Zonas / Datos
                            </button>
                            {u.email !== 'alejandrosaezh@iacondo.com' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(userId)}
                                style={{ padding: '0.3rem 0.65rem', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', border: 'none', fontSize: '0.75rem', cursor: 'pointer' }}
                              >
                                🗑️
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Formulario para Registrar / Editar Integrante, Zonas y Definir Funciones */}
            <div style={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: '16px', padding: '1.5rem', alignSelf: 'start' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '800', marginTop: 0 }}>
                {userForm.id ? '✏️ Editar Integrante y Zonas Asignadas' : '➕ Agregar Nuevo Miembro (Comercial por Zona, Director, Técnico o IA)'}
              </h3>

              <form onSubmit={handleSaveUser} method="POST" action="/api/iacondo-panel/users">
                <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.95rem' }}>
                  <legend style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
                    Datos del integrante de IA Condo
                  </legend>

                  <div>
                    <label htmlFor="user-name" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                      Nombre y Apellido (o Nombre del Agente IA) *
                    </label>
                    <input
                      id="user-name"
                      name="name"
                      type="text"
                      required
                      placeholder="Ej. Carlos Mendoza"
                      value={userForm.name}
                      onChange={e => setUserForm({ ...userForm, name: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                    />
                  </div>

                  <div>
                    <label htmlFor="user-role" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                      Departamento / Eslabón en la Cadena *
                    </label>
                    <select
                      id="user-role"
                      name="role"
                      value={userForm.role}
                      onChange={e => setUserForm({ ...userForm, role: e.target.value, roleLabel: ROLE_LABELS[e.target.value]?.label || '' })}
                      style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                    >
                      <option value="ventas">📈 Agente Comercial (Recibe Leads según sus Zonas Asignadas)</option>
                      <option value="director">📊 Director del Equipo Comercial y Operaciones (Supervisa Conversión y SLA)</option>
                      <option value="ia_implementacion">🤖 Agente IA de Implementación (Solicita Censo, Alícuotas y Bancos)</option>
                      <option value="programacion">💻 Programación e Implementación (Configura Condominio en app.iacondo.com)</option>
                      <option value="soporte">🛠️ Departamento de Soporte Técnico (Atiende Tickets de Condominios)</option>
                      <option value="administracion">💳 Administración y Facturación (Suscripciones B2B/B2C y Recargas IA)</option>
                      <option value="admin">👑 CEO & Dirección General (Control Total del Ecosistema)</option>
                    </select>
                  </div>

                  {/* PASO 3: SELECTOR DE ZONAS GEOGRÁFICAS DEL PAÍS ASIGNADAS POR EL CEO */}
                  <div style={{
                    padding: '0.85rem',
                    borderRadius: '10px',
                    background: 'rgba(6, 13, 24, 0.85)',
                    border: '1px solid rgba(56, 189, 248, 0.35)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', flexWrap: 'wrap', gap: '0.35rem' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: '800', color: '#38bdf8' }}>
                        🗺️ Selector de Zonas del País Asignadas (Paso 3):
                      </span>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          onClick={() => setUserForm({ ...userForm, assignedZones: VENEZUELA_ZONES.map(z => z.id) })}
                          style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(56,189,248,0.18)', color: '#38bdf8', border: 'none', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                        >
                          Seleccionar Todas
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserForm({ ...userForm, assignedZones: ['gran_caracas'] })}
                          style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(148,163,184,0.18)', color: '#cbd5e1', border: 'none', fontSize: '0.7rem', cursor: 'pointer' }}
                        >
                          Solo Gran Caracas
                        </button>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gap: '0.38rem' }}>
                      {VENEZUELA_ZONES.map(zone => {
                        const checked = (userForm.assignedZones || []).includes(zone.id);
                        return (
                          <label key={zone.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: checked ? '#fff' : '#94a3b8', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={e => {
                                const current = Array.isArray(userForm.assignedZones) ? userForm.assignedZones : [];
                                const next = e.target.checked
                                  ? [...new Set([...current, zone.id])]
                                  : current.filter(z => z !== zone.id);
                                setUserForm({ ...userForm, assignedZones: next });
                              }}
                            />
                            <span>{zone.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="user-functions" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                      Funciones y Responsabilidades en la Cadena *
                    </label>
                    <textarea
                      id="user-functions"
                      name="functions"
                      rows={3}
                      required
                      placeholder="Describe qué hace exactamente este rol cuando recibe un condominio y qué activa su paso al siguiente eslabón..."
                      value={userForm.functions}
                      onChange={e => setUserForm({ ...userForm, functions: e.target.value })}
                      style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.83rem' }}
                    />
                  </div>

                  <div style={{
                    padding: '0.65rem 0.8rem',
                    borderRadius: '8px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    fontSize: '0.75rem',
                    color: '#cbd5e1',
                    lineHeight: '1.4'
                  }}>
                    💡 <strong style={{ color: '#34d399' }}>Usuarios Ilimitados sin gastar buzones en IONOS:</strong> El <strong>Correo de Login</strong> es un usuario interno de <code>panel.iacondo.com</code> (puedes autogenerarle <code>nombre@iacondo.com</code> aquí mismo sin crearlo en IONOS, o usar su Gmail). En <strong>Correo Agenda (.ics)</strong> coloca su <code>@gmail.com</code> o <code>@icloud.com</code> personal para que le suenen las alarmas en su celular.
                  </div>

                  <div className="panel-2col-grid">
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem', gap: '0.3rem' }}>
                        <label htmlFor="user-email" style={{ fontSize: '0.82rem', fontWeight: '600', color: '#cbd5e1' }}>
                          Usuario / Correo de Login *
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const slug = String(userForm.name || 'agente')
                              .normalize('NFD')
                              .replace(/[\u0300-\u036f]/g, '')
                              .toLowerCase()
                              .replace(/[^a-z0-9\s]/g, '')
                              .trim()
                              .split(/\s+/)
                              .slice(0, 2)
                              .join('.');
                            setUserForm({ ...userForm, email: `${slug || 'agente'}@iacondo.com` });
                          }}
                          style={{
                            padding: '0.15rem 0.45rem',
                            borderRadius: '5px',
                            background: 'rgba(56, 189, 248, 0.18)',
                            color: '#38bdf8',
                            border: '1px solid rgba(56, 189, 248, 0.35)',
                            fontSize: '0.68rem',
                            fontWeight: '700',
                            cursor: 'pointer'
                          }}
                        >
                          ⚡ Autogenerar @iacondo.com
                        </button>
                      </div>
                      <input
                        id="user-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="andres.hofle@iacondo.com o su Gmail"
                        value={userForm.email}
                        onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                      />
                    </div>

                    <div>
                      <label htmlFor="user-password" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                        Contraseña {userForm.id ? '(Opcional)' : '*'}
                      </label>
                      <input
                        id="user-password"
                        name="password"
                        type="text"
                        required={!userForm.id}
                        placeholder="Clave de acceso al panel"
                        value={userForm.password}
                        onChange={e => setUserForm({ ...userForm, password: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                      />
                    </div>
                  </div>

                  <div className="panel-2col-grid">
                    <div>
                      <label htmlFor="user-calendar" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                        Correo Personal en Celular (Agenda .ics) *
                      </label>
                      <input
                        id="user-calendar"
                        name="calendarEmail"
                        type="email"
                        required
                        placeholder="Ej. sucorreo@gmail.com o @icloud.com"
                        value={userForm.calendarEmail}
                        onChange={e => setUserForm({ ...userForm, calendarEmail: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                      />
                    </div>

                    <div>
                      <label htmlFor="user-phone" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                        WhatsApp Celular para Alertas (Paso 4) *
                      </label>
                      <input
                        id="user-phone"
                        name="whatsappPhone"
                        type="tel"
                        inputMode="tel"
                        required
                        placeholder="Ej. +584141234567"
                        value={userForm.whatsappPhone}
                        onChange={e => setUserForm({ ...userForm, whatsappPhone: e.target.value })}
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    style={{
                      padding: '0.8rem',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
                      color: '#fff',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    💾 Guardar Integrante, Zonas y Alertas en IA Condo
                  </button>
                </fieldset>
              </form>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB CONDOMINIOS: CONDOMINIOS REALES, SUSCRIPCIONES B2B Y TELÉFONOS B2C/GARITAS
            =================================================================== */}
        {!isAgentAppMode && activeTab === 'condominios' && (
          <PanelCondominiumsTab
            apiBase={API_BASE}
            authFetch={panelFetch}
            onCountChange={setPanelCondosCount}
          />
        )}

        {/* ===================================================================
            TAB GARITAS: DIRECTORIO MAESTRO DE GARITAS Y VÍNCULOS N:M
            =================================================================== */}
        {!isAgentAppMode && activeTab === 'garitas' && (
          <PanelGaritasTab
            apiBase={API_BASE}
            authFetch={panelFetch}
            onCountChange={setPanelGaritasCount}
          />
        )}

        {!isAgentAppMode && activeTab === 'tutoriales' && (
          <PanelTutorialsTab
            apiBase={API_BASE}
            authFetch={panelFetch}
            showToast={showToast}
          />
        )}

        {/* ===================================================================
            TAB 5: CENTRO DE ENTRENAMIENTO MULTI-AGENTE DE IA CONDO
            (Sofía Comercialización, Agente de Implementación, Amanda Servicio al Cliente,
             Agente de los Condominios y Nuevos Agentes Personalizados)
            =================================================================== */}
        {!isAgentAppMode && activeTab === 'ia' && (
          <div className="panel-ia-layout">
            {/* COLUMNA IZQUIERDA: SELECTOR DE AGENTES DE IA CONDO */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* 1. AGENTES FIJOS DE IA CONDO */}
              <div style={{ background: 'rgba(15, 23, 42, 0.92)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '16px', padding: '1.1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#38bdf8', background: 'rgba(56, 189, 248, 0.14)', border: '1px solid rgba(56, 189, 248, 0.35)', padding: '0.18rem 0.6rem', borderRadius: '999px' }}>
                    🏢 AGENTES FIJOS DE IACONDO
                  </span>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.78rem', margin: '0 0 0.85rem 0', lineHeight: 1.45 }}>
                  Selecciona cualquiera de los agentes corporativos de <strong>IA Condo</strong> para entrenarlo y configurar cómo responde:
                </p>

                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {catalogAiAgents
                    .filter(ag => ag.id !== 'agent_condominios_base' && ag.isFixedCore)
                    .map(ag => {
                      const isSelected = selectedAiAgentId === ag.id;
                      const icon =
                        ag.id === 'agent_comercial_sofia'
                          ? '💼'
                          : ag.id === 'agent_implementacion'
                          ? '🚀'
                          : '🎧';
                      return (
                        <button
                          key={ag.id}
                          type="button"
                          onClick={() => handleSelectAiAgentForTraining(ag)}
                          style={{
                            textAlign: 'left',
                            padding: '0.85rem',
                            borderRadius: '12px',
                            border: isSelected ? '2px solid #0ea5e9' : '1px solid rgba(148, 163, 184, 0.22)',
                            background: isSelected ? 'rgba(14, 165, 233, 0.16)' : 'rgba(6, 13, 24, 0.85)',
                            color: '#f8fafc',
                            cursor: 'pointer',
                            display: 'grid',
                            gap: '0.28rem'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                              {ag.avatarUrl ? (
                                <img
                                  src={ag.avatarUrl}
                                  alt={ag.shortName || ag.name}
                                  style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid rgba(56, 189, 248, 0.6)', flexShrink: 0 }}
                                />
                              ) : (
                                <span style={{ fontSize: '1.05rem', flexShrink: 0 }}>{icon}</span>
                              )}
                              <strong style={{ fontSize: '0.9rem', color: isSelected ? '#38bdf8' : '#f8fafc', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {ag.name}
                              </strong>
                            </div>
                            <span style={{ fontSize: '0.66rem', padding: '0.14rem 0.45rem', borderRadius: '999px', background: ag.active !== false ? 'rgba(74, 222, 128, 0.16)' : 'rgba(245, 158, 11, 0.16)', color: ag.active !== false ? '#4ade80' : '#fbbf24', fontWeight: '800', flexShrink: 0 }}>
                              {isSelected ? '✎ Entrenando' : ag.active !== false ? 'Activo' : 'Pausa'}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: '600' }}>{ag.role}</div>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* 2. AGENTE DE LOS CONDOMINIOS (PLANTILLA MAESTRA MULTI-CONDOMINIO) */}
              {(() => {
                const condoMasterAg =
                  catalogAiAgents.find(a => a.id === 'agent_condominios_base') ||
                  FIXED_CORE_AGENTS_FALLBACK[3];
                const isSelected = selectedAiAgentId === 'agent_condominios_base';
                return (
                  <div style={{ background: 'rgba(15, 23, 42, 0.92)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '16px', padding: '1.1rem' }}>
                    <span style={{ display: 'inline-block', fontSize: '0.7rem', fontWeight: '800', color: '#34d399', background: 'rgba(16, 185, 129, 0.16)', border: '1px solid rgba(16, 185, 129, 0.4)', padding: '0.18rem 0.6rem', borderRadius: '999px', marginBottom: '0.45rem' }}>
                      🏘️ AGENTE DE LOS CONDOMINIOS (MULTI-CONDOMINIO)
                    </span>
                    <p style={{ color: '#94a3b8', fontSize: '0.77rem', margin: '0 0 0.75rem 0', lineHeight: 1.45 }}>
                      Es el agente que atiende a los vecinos de cada conjunto. Aquí entrenas su <strong>cerebro maestro global</strong>, y cada condominio le asigna su propio nombre (ej. <strong>Carlos</strong> en Semeruco, <strong>Pepe</strong> en otro) y sus indicaciones locales:
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectAiAgentForTraining(condoMasterAg)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.9rem',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #10b981' : '1px solid rgba(16, 185, 129, 0.3)',
                        background: isSelected ? 'rgba(16, 185, 129, 0.18)' : 'rgba(6, 13, 24, 0.85)',
                        color: '#f8fafc',
                        cursor: 'pointer',
                        display: 'grid',
                        gap: '0.3rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                        <strong style={{ fontSize: '0.92rem', color: '#34d399' }}>
                          🏘️ Agente de los Condominios
                        </strong>
                        <span style={{ fontSize: '0.68rem', padding: '0.16rem 0.5rem', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.22)', color: '#34d399', fontWeight: '800' }}>
                          {isSelected ? '✎ Entrenando' : 'Plantilla Maestra'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: '600' }}>
                        Normas Globales IA Condo + Indicaciones de cada Condominio
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                        Ej: &ldquo;Carlos&rdquo; en Semeruco • &ldquo;Pepe&rdquo; en otro conjunto
                      </div>
                    </button>
                  </div>
                );
              })()}

              {/* 3. AGENTES PERSONALIZADOS ADICIONALES + CREAR NUEVO AGENTE */}
              <div style={{ background: 'rgba(15, 23, 42, 0.92)', border: '1px solid rgba(192, 132, 252, 0.3)', borderRadius: '16px', padding: '1.1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#e9d5ff', background: 'rgba(192, 132, 252, 0.16)', border: '1px solid rgba(192, 132, 252, 0.35)', padding: '0.18rem 0.6rem', borderRadius: '999px' }}>
                    ✨ NUEVOS AGENTES ESPECIALIZADOS
                  </span>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.76rem', margin: '0 0 0.75rem 0', lineHeight: 1.45 }}>
                  Crea y entrena nuevos agentes de IA para futuras áreas o automatizaciones de IA Condo:
                </p>

                {catalogAiAgents.filter(ag => !ag.isFixedCore).length > 0 && (
                  <div style={{ display: 'grid', gap: '0.55rem', marginBottom: '0.75rem' }}>
                    {catalogAiAgents
                      .filter(ag => !ag.isFixedCore)
                      .map(ag => {
                        const isSelected = selectedAiAgentId === ag.id;
                        return (
                          <div
                            key={ag.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '0.4rem',
                              padding: '0.7rem 0.8rem',
                              borderRadius: '10px',
                              border: isSelected ? '2px solid #c084fc' : '1px solid rgba(148,163,184,0.2)',
                              background: isSelected ? 'rgba(192, 132, 252, 0.16)' : 'rgba(6, 13, 24, 0.85)',
                              cursor: 'pointer'
                            }}
                            onClick={() => handleSelectAiAgentForTraining(ag)}
                          >
                            <div style={{ minWidth: 0 }}>
                              <strong style={{ display: 'block', fontSize: '0.85rem', color: '#e9d5ff' }}>
                                🤖 {ag.name}
                              </strong>
                              <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>{ag.role}</span>
                            </div>
                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                handleDeleteAiAgent(ag.id, ag.name);
                              }}
                              title="Eliminar este agente"
                              style={{ background: 'rgba(239,68,68,0.16)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.35)', borderRadius: '6px', padding: '0.25rem 0.5rem', fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer' }}
                            >
                              🗑️
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleSelectAiAgentForTraining('__new__')}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    border: selectedAiAgentId === '__new__' ? '2px solid #c084fc' : '1px dashed rgba(192, 132, 252, 0.5)',
                    background: selectedAiAgentId === '__new__' ? 'rgba(147, 51, 234, 0.28)' : 'rgba(147, 51, 234, 0.12)',
                    color: '#f3e8ff',
                    fontWeight: '800',
                    fontSize: '0.82rem',
                    cursor: 'pointer'
                  }}
                >
                  ➕ Crear Nuevo Agente de IA
                </button>
              </div>
            </div>

            {/* COLUMNA DERECHA: MESA DE ENTRENAMIENTO DEL AGENTE SELECCIONADO */}
            <div ref={agentTrainingPanelRef} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', minWidth: 0, scrollMarginTop: '4.5rem' }}>
              <div style={{
                background: 'rgba(15, 23, 42, 0.94)',
                border:
                  selectedAiAgentId === 'agent_condominios_base'
                    ? '1px solid rgba(16, 185, 129, 0.45)'
                    : selectedAiAgentId === '__new__'
                    ? '1px solid rgba(192, 132, 252, 0.45)'
                    : '1px solid rgba(56, 189, 248, 0.35)',
                borderRadius: '16px',
                padding: 'clamp(0.9rem, 3vw, 1.5rem)'
              }}>
                {/* ENCABEZADO DEL AGENTE EN ENTRENAMIENTO */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem', paddingBottom: '0.85rem', borderBottom: '1px solid rgba(148, 163, 184, 0.18)' }}>
                  <div>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.72rem',
                      fontWeight: '800',
                      marginBottom: '0.4rem',
                      background:
                        selectedAiAgentId === 'agent_condominios_base'
                          ? 'rgba(16, 185, 129, 0.2)'
                          : selectedAiAgentId === '__new__'
                          ? 'rgba(192, 132, 252, 0.2)'
                          : 'rgba(56, 189, 248, 0.18)',
                      color:
                        selectedAiAgentId === 'agent_condominios_base'
                          ? '#34d399'
                          : selectedAiAgentId === '__new__'
                          ? '#e9d5ff'
                          : '#38bdf8'
                    }}>
                      {selectedAiAgentId === 'agent_condominios_base'
                        ? '🏘️ PLANTILLA MAESTRA PARA TODOS LOS CONDOMINIOS'
                        : selectedAiAgentId === '__new__'
                        ? '➕ CREACIÓN Y ENTRENAMIENTO DE NUEVO AGENTE'
                        : '🏢 AGENTE FIJO CORPORATIVO DE IA CONDO'}
                    </span>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: '#fff' }}>
                      {selectedAiAgentId === '__new__'
                        ? '➕ Crear y Entrenar Nuevo Agente de IA'
                        : `🧠 Centro de Entrenamiento: ${agentForm.name}`}
                    </h2>
                    <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '0.3rem 0 0 0', lineHeight: 1.5 }}>
                      {selectedAiAgentId === 'agent_condominios_base'
                        ? 'Configura aquí las normas maestras y campos obligatorios del Agente de los Condominios. Cada conjunto residencial define su propio nombre (ej. "Carlos" en Semeruco, "Pepe" en otro) y añade sus indicaciones particulares sobre esta base.'
                        : selectedAiAgentId === 'agent_comercial_sofia'
                        ? `Entrena a Sofía (Agente de Comercialización) para atender prospectos, enviar el Demo Personalizado (${DEMO_URL}) y agendar llamadas a tus ejecutivos.`
                        : selectedAiAgentId === 'agent_implementacion'
                        ? 'Entrena al Agente de Implementación para guiar a los nuevos condominios aprobados en la entrega de su censo de inmuebles, propietarios, alícuotas y bancos.'
                        : selectedAiAgentId === 'agent_servicio_amanda'
                        ? 'Entrena a Amanda (nuestra Agente de Servicio al Cliente) para atender consultas operativas y tickets de soporte de las Juntas de Condominio.'
                        : 'Define la identidad, especialidad e instrucciones maestras de entrenamiento para este agente.'}
                    </p>
                  </div>
                </div>

                {/* FORMULARIO DE ENTRENAMIENTO DEL AGENTE SELECCIONADO */}
                <form onSubmit={handleSaveAiAgent} style={{ display: 'grid', gap: '1rem' }}>
                  {/* Datos de Identidad del Agente */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '0.75rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                        {selectedAiAgentId === 'agent_condominios_base'
                          ? 'Título de la Plantilla en el Panel'
                          : 'Nombre del Agente IA *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Amanda — Agente de Servicio al Cliente"
                        value={agentForm.name ?? ''}
                        onChange={e => {
                          playbookDirtyRef.current = true;
                          const val = e.target.value;
                          setAgentForm(prev => ({ ...prev, name: val }));
                        }}
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontWeight: '700' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                        Especialidad / Rol del Agente *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Servicio al Cliente y Soporte IA Condo"
                        value={agentForm.role ?? ''}
                        onChange={e => {
                          playbookDirtyRef.current = true;
                          const val = e.target.value;
                          setAgentForm(prev => ({ ...prev, role: val }));
                        }}
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                        Canales Activos
                      </label>
                      <input
                        type="text"
                        value={agentForm.channels ?? ''}
                        onChange={e => {
                          playbookDirtyRef.current = true;
                          const val = e.target.value;
                          setAgentForm(prev => ({ ...prev, channels: val }));
                        }}
                        style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#38bdf8', border: '1px solid rgba(148,163,184,0.3)' }}
                      />
                    </div>
                  </div>

                  {/* Foto / Avatar del Agente IA (se muestra en el chat y en el botón flotante movible de la App) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap', background: 'rgba(6, 13, 24, 0.72)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: '12px', padding: '0.75rem 0.9rem' }}>
                    <div style={{ width: '58px', height: '58px', borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(56, 189, 248, 0.6)', background: 'linear-gradient(135deg, #0284c7, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '1.5rem' }}>
                      {agentForm.avatarUrl ? (
                        <img src={agentForm.avatarUrl} alt={agentForm.shortName || 'Agente'} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : (
                        '🤖'
                      )}
                    </div>
                    <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '800', color: '#e2e8f0', marginBottom: '0.25rem' }}>
                        📸 Foto del Agente (visible en el botón circular y cabecera del chat en la App)
                      </label>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <label
                          style={{
                            padding: '0.42rem 0.75rem',
                            borderRadius: '8px',
                            background: 'rgba(14, 165, 233, 0.2)',
                            border: '1px solid rgba(56, 189, 248, 0.45)',
                            color: '#7dd3fc',
                            fontSize: '0.76rem',
                            fontWeight: '800',
                            cursor: 'pointer'
                          }}
                        >
                          ⬆️ Subir Foto
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onerror = () => {
                                showToast('⚠️ No se pudo leer el archivo de imagen');
                                setAgentSaveFeedback({ type: 'error', text: '⚠️ No se pudo leer el archivo seleccionado. Prueba con JPG o PNG.' });
                              };
                              reader.onload = (ev) => {
                                const img = new Image();
                                img.onerror = () => {
                                  showToast('⚠️ Formato de imagen no compatible en este navegador');
                                  setAgentSaveFeedback({ type: 'error', text: '⚠️ Formato de imagen no compatible (ej. HEIC). Usa JPG, PNG o WebP, o pega una URL https://...' });
                                };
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
                                  playbookDirtyRef.current = true;
                                  setAgentSaveFeedback(null);
                                  setAgentForm(prev => ({ ...prev, avatarUrl: compressed }));
                                };
                                img.src = ev.target.result;
                              };
                              reader.readAsDataURL(file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        <input
                          type="url"
                          placeholder="o pega URL https://... de la foto"
                          value={agentForm.avatarUrl && !String(agentForm.avatarUrl).startsWith('data:') ? agentForm.avatarUrl : ''}
                          onChange={(e) => {
                            playbookDirtyRef.current = true;
                            const val = e.target.value;
                            setAgentForm(prev => ({ ...prev, avatarUrl: val }));
                          }}
                          style={{ flex: '1 1 180px', padding: '0.42rem 0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.76rem' }}
                        />
                        {agentForm.avatarUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              playbookDirtyRef.current = true;
                              setAgentForm(prev => ({ ...prev, avatarUrl: '' }));
                            }}
                            style={{ padding: '0.42rem 0.65rem', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.16)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', fontSize: '0.74rem', fontWeight: '700', cursor: 'pointer' }}
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.3rem' }}>
                      Descripción de Funciones y Propósito
                    </label>
                    <textarea
                      rows={2}
                      value={agentForm.description ?? ''}
                      onChange={e => {
                        playbookDirtyRef.current = true;
                        const val = e.target.value;
                        setAgentForm(prev => ({ ...prev, description: val }));
                      }}
                      placeholder="Resumen de qué hace este agente dentro de IA Condo..."
                      style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#e2e8f0', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.82rem' }}
                    />
                  </div>

                  {/* GUÍA VISUAL UNIVERSAL: ¿QUÉ ES UNA HABILIDAD (SKILL) DEL AGENTE? */}
                  <div style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(16, 185, 129, 0.07))', border: '1px solid rgba(99, 102, 241, 0.4)', borderRadius: '12px', padding: '0.95rem 1.05rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.55rem' }}>
                      <div>
                        <span style={{ display: 'inline-block', background: 'rgba(99, 102, 241, 0.22)', border: '1px solid rgba(129, 140, 248, 0.45)', color: '#a5b4fc', padding: '0.16rem 0.55rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                          ⚡ ARQUITECTURA DE HABILIDADES (SKILLS) IA CONDO
                        </span>
                        <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#f8fafc' }}>
                          🧩 ¿Qué es una Habilidad (Skill) del Agente?
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#cbd5e1', marginTop: '0.15rem' }}>
                          Una <strong>Habilidad</strong> es una competencia específica que le enseñas al Agente para que sepa atender y resolver una gestión de principio a fin mediante <strong>3 pilares</strong>:
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '0.55rem' }}>
                      <div style={{ background: 'rgba(6, 13, 24, 0.8)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '9px', padding: '0.65rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#38bdf8', marginBottom: '0.2rem' }}>
                          🎯 1. Disparador (¿Cuándo se activa?)
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', lineHeight: 1.4 }}>
                          Qué solicitud o situación activa la habilidad (ej. pedir invitación de visita, reservar salón, pedir demo).
                        </div>
                      </div>
                      <div style={{ background: 'rgba(6, 13, 24, 0.8)', border: '1px solid rgba(251, 191, 36, 0.3)', borderRadius: '9px', padding: '0.65rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#fbbf24', marginBottom: '0.2rem' }}>
                          📋 2. Datos que Solicita (Requisitos)
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', lineHeight: 1.4 }}>
                          Qué preguntas obligatorias debe hacer el agente antes de ejecutar la tarea (ej. nombre, placa, fecha).
                        </div>
                      </div>
                      <div style={{ background: 'rgba(6, 13, 24, 0.8)', border: '1px solid rgba(52, 211, 153, 0.3)', borderRadius: '9px', padding: '0.65rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#34d399', marginBottom: '0.2rem' }}>
                          ⚡ 3. Acción que Ejecuta (Reglas)
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', lineHeight: 1.4 }}>
                          Cómo procesa la solicitud, qué reglas valida y a quién notifica por WhatsApp o en el sistema.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CAMPOS ESPECÍFICOS DE SOFÍA (COMERCIALIZACIÓN) */}
                  {selectedAiAgentId === 'agent_comercial_sofia' && (
                    <div style={{ background: 'rgba(14, 165, 233, 0.08)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '12px', padding: '1rem', display: 'grid', gap: '0.85rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '0.75rem' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#38bdf8', marginBottom: '0.25rem' }}>
                            WhatsApp Principal de Respaldo Comercial
                          </label>
                          <input
                            type="tel"
                            value={playbookForm.humanAgentWhatsapp ?? ''}
                            onChange={e => {
                              playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setPlaybookForm(prev => ({ ...prev, humanAgentWhatsapp: val }));
                            }}
                            style={{ width: '100%', padding: '0.58rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#38bdf8', marginBottom: '0.25rem' }}>
                            Correos de Agenda Principal (.ics Copia Ejecutiva)
                          </label>
                          <input
                            type="text"
                            value={playbookForm.humanAgentCalendarEmail ?? ''}
                            onChange={e => {
                              playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setPlaybookForm(prev => ({ ...prev, humanAgentCalendarEmail: val }));
                            }}
                            style={{ width: '100%', padding: '0.58rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#38bdf8', marginBottom: '0.3rem' }}>
                          📜 Especificación Maestra y Directiva Central de Sofía (Identidad, Routing, Módulos y Guardrails)
                        </label>
                        <textarea
                          rows={10}
                          value={playbookForm.customInstructions ?? ''}
                          onChange={e => {
                            playbookDirtyRef.current = true;
                            const val = e.target.value;
                            setPlaybookForm(prev => ({ ...prev, customInstructions: val }));
                            setAgentForm(prev => ({ ...prev, trainingInstructions: val }));
                          }}
                          style={{ width: '100%', padding: '0.7rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.83rem', lineHeight: 1.5 }}
                        />
                      </div>
                    </div>
                  )}

                  {/* CAMPOS ESPECÍFICOS DEL AGENTE DE LOS CONDOMINIOS (PLANTILLA MAESTRA MULTI-CONDOMINIO) */}
                  {selectedAiAgentId === 'agent_condominios_base' && (
                    <div style={{ background: 'rgba(16, 185, 129, 0.07)', border: '1px solid rgba(16, 185, 129, 0.35)', borderRadius: '12px', padding: '1.1rem', display: 'grid', gap: '0.9rem' }}>
                      <div style={{ background: 'rgba(6, 13, 24, 0.75)', border: '1px solid rgba(56, 189, 248, 0.28)', borderRadius: '10px', padding: '0.85rem', fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                        <strong style={{ color: '#38bdf8', display: 'block', marginBottom: '0.25rem' }}>
                          💡 ¿Cómo se combina este entrenamiento de Habilidades Maestras con cada Condominio?
                        </strong>
                        1️⃣ <strong>Habilidades Maestras Globales (Aquí en el Panel IA Condo):</strong> Define cómo razona el agente y qué habilidades operativas tiene en todos los condominios (Invitaciones, Delivery 2h, Portón, Pagos por Deuda Total, Agenda de Proveedores y cualquier habilidad nueva que agregues abajo).<br />
                        2️⃣ <strong>Habilidades e Indicaciones Locales (En la App de cada Conjunto):</strong> Cada condominio elige el nombre de su agente (ej. <strong>&ldquo;Carlos&rdquo;</strong> en Semeruco) y puede sumarle sus propias habilidades locales desde <em>Configuración &rarr; Agente</em>.
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: '#38bdf8', marginBottom: '0.25rem' }}>
                          🧠 Personalidad Base, Comprensión Semántica y Regla de &ldquo;Preguntar hasta Entender&rdquo;
                        </label>
                        <textarea
                          rows={4}
                          value={playbookForm.carlosGlobalConfig?.globalPersonalityAndTone ?? ''}
                          onChange={e => {
                            playbookDirtyRef.current = true;
                            const val = e.target.value;
                            setPlaybookForm(prev => ({
                              ...prev,
                              carlosGlobalConfig: {
                                ...(prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG),
                                globalPersonalityAndTone: val
                              }
                            }));
                          }}
                          style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.82rem', lineHeight: 1.45 }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '0.85rem' }}>
                        <div style={{ background: 'rgba(6, 13, 24, 0.55)', border: '1px solid rgba(52, 211, 153, 0.3)', borderRadius: '10px', padding: '0.75rem' }}>
                          <span style={{ display: 'inline-block', background: 'rgba(52, 211, 153, 0.16)', color: '#34d399', padding: '0.12rem 0.48rem', borderRadius: '999px', fontSize: '0.65rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                            ⚡ HABILIDAD BASE #1
                          </span>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: '#34d399', marginBottom: '0.25rem' }}>
                            🎟️ Invitaciones de Visita (Nombre Real, Duración, Carro/Moto/A pie, Cédula y Placa)
                          </label>
                          <textarea
                            rows={7}
                            value={playbookForm.carlosGlobalConfig?.taskRules?.guestInvitation ?? ''}
                            onChange={e => {
                              playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setPlaybookForm(prev => ({
                                ...prev,
                                carlosGlobalConfig: {
                                  ...(prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG),
                                  taskRules: {
                                    ...(prev.carlosGlobalConfig?.taskRules || DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules),
                                    guestInvitation: val
                                  }
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.8rem', lineHeight: 1.45 }}
                          />
                        </div>

                        <div style={{ background: 'rgba(6, 13, 24, 0.55)', border: '1px solid rgba(251, 191, 36, 0.3)', borderRadius: '10px', padding: '0.75rem' }}>
                          <span style={{ display: 'inline-block', background: 'rgba(251, 191, 36, 0.16)', color: '#fbbf24', padding: '0.12rem 0.48rem', borderRadius: '999px', fontSize: '0.65rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                            ⚡ HABILIDAD BASE #2
                          </span>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: '#fbbf24', marginBottom: '0.25rem' }}>
                            🛵 Pases de Delivery y Servicios (Vigencia 2h + Aviso antes de vencer)
                          </label>
                          <textarea
                            rows={7}
                            value={playbookForm.carlosGlobalConfig?.taskRules?.deliveryPass ?? ''}
                            onChange={e => {
                              playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setPlaybookForm(prev => ({
                                ...prev,
                                carlosGlobalConfig: {
                                  ...(prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG),
                                  taskRules: {
                                    ...(prev.carlosGlobalConfig?.taskRules || DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules),
                                    deliveryPass: val
                                  }
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.8rem', lineHeight: 1.45 }}
                          />
                        </div>

                        <div style={{ background: 'rgba(6, 13, 24, 0.55)', border: '1px solid rgba(167, 139, 250, 0.3)', borderRadius: '10px', padding: '0.75rem' }}>
                          <span style={{ display: 'inline-block', background: 'rgba(167, 139, 250, 0.16)', color: '#c4b5fd', padding: '0.12rem 0.48rem', borderRadius: '999px', fontSize: '0.65rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                            ⚡ HABILIDAD BASE #3
                          </span>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: '#c4b5fd', marginBottom: '0.25rem' }}>
                            🔑 Acceso Fijo al Portón y Personas Autorizadas (Permisos 1 al 6)
                          </label>
                          <textarea
                            rows={5}
                            value={playbookForm.carlosGlobalConfig?.taskRules?.gateAndAuthorized ?? ''}
                            onChange={e => {
                              playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setPlaybookForm(prev => ({
                                ...prev,
                                carlosGlobalConfig: {
                                  ...(prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG),
                                  taskRules: {
                                    ...(prev.carlosGlobalConfig?.taskRules || DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules),
                                    gateAndAuthorized: val
                                  }
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.8rem', lineHeight: 1.45 }}
                          />
                        </div>

                        <div style={{ background: 'rgba(6, 13, 24, 0.55)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '10px', padding: '0.75rem' }}>
                          <span style={{ display: 'inline-block', background: 'rgba(56, 189, 248, 0.16)', color: '#7dd3fc', padding: '0.12rem 0.48rem', borderRadius: '999px', fontSize: '0.65rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                            ⚡ HABILIDAD BASE #4
                          </span>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: '#7dd3fc', marginBottom: '0.25rem' }}>
                            🏦 Pagos por Deuda Total, Bancos Oficiales, Recibos PDF y Conciliación
                          </label>
                          <textarea
                            rows={5}
                            value={playbookForm.carlosGlobalConfig?.taskRules?.paymentsAndReceipts ?? ''}
                            onChange={e => {
                              playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setPlaybookForm(prev => ({
                                ...prev,
                                carlosGlobalConfig: {
                                  ...(prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG),
                                  taskRules: {
                                    ...(prev.carlosGlobalConfig?.taskRules || DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules),
                                    paymentsAndReceipts: val
                                  }
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.8rem', lineHeight: 1.45 }}
                          />
                        </div>

                        <div style={{ gridColumn: '1 / -1', background: 'rgba(6, 13, 24, 0.55)', border: '1px solid rgba(16, 185, 129, 0.35)', borderRadius: '10px', padding: '0.75rem' }}>
                          <span style={{ display: 'inline-block', background: 'rgba(16, 185, 129, 0.16)', color: '#6ee7b7', padding: '0.12rem 0.48rem', borderRadius: '999px', fontSize: '0.65rem', fontWeight: '800', marginBottom: '0.25rem' }}>
                            ⚡ HABILIDAD BASE #5
                          </span>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: '#6ee7b7', marginBottom: '0.25rem' }}>
                            📒 Agenda de Contactos y Proveedores del Condominio (Solo con Autorización de un Miembro de la Junta)
                          </label>
                          <textarea
                            rows={4}
                            value={playbookForm.carlosGlobalConfig?.taskRules?.agendaAndProviders ?? DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules.agendaAndProviders}
                            onChange={e => {
                              playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setPlaybookForm(prev => ({
                                ...prev,
                                carlosGlobalConfig: {
                                  ...(prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG),
                                  taskRules: {
                                    ...(prev.carlosGlobalConfig?.taskRules || DEFAULT_CARLOS_GLOBAL_CONFIG.taskRules),
                                    agendaAndProviders: val
                                  }
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.8rem', lineHeight: 1.45 }}
                          />
                        </div>
                      </div>

                      {/* CONSTRUCTOR DINÁMICO DE NUEVAS HABILIDADES MAESTRAS DEL AGENTE DE CONDOMINIOS */}
                      <div style={{ background: 'rgba(6, 13, 24, 0.85)', border: '1px solid rgba(99, 102, 241, 0.4)', borderRadius: '11px', padding: '0.95rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
                          <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#a5b4fc' }}>
                              ⚡ Habilidades Maestras Adicionales del Agente de Condominios
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                              Agrega aquí nuevas habilidades operativas que se activarán en todos los condominios de IA Condo:
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              playbookDirtyRef.current = true;
                              setPlaybookForm(prev => {
                                const currentCfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                                const list = Array.isArray(currentCfg.customSkills) ? currentCfg.customSkills : [];
                                return {
                                  ...prev,
                                  carlosGlobalConfig: {
                                    ...currentCfg,
                                    customSkills: [
                                      ...list,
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
                            style={{
                              background: 'linear-gradient(135deg, #6366f1, #10b981)',
                              border: 'none',
                              color: '#fff',
                              borderRadius: '8px',
                              padding: '0.45rem 0.85rem',
                              fontSize: '0.76rem',
                              fontWeight: '800',
                              cursor: 'pointer'
                            }}
                          >
                            ➕ Agregar Nueva Habilidad Maestra
                          </button>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.7rem' }}>
                          {[
                            {
                              icon: '🎉',
                              title: 'Reserva de Salón de Fiesta / Caney',
                              triggerWhen: 'Cuando un vecino solicita reservar el Salón de Fiesta, Caney o Parrillera.',
                              requiredData: 'Fecha del evento, horario y cantidad de invitados.',
                              instructions: 'Verifica que el inmueble esté al día, informa las normas de uso y envía la solicitud al miembro de la Junta.'
                            },
                            {
                              icon: '🚚',
                              title: 'Permiso de Mudanza o Camión de Carga',
                              triggerWhen: 'Cuando un vecino solicita autorización para mudanza o ingreso de flete.',
                              requiredData: 'Fecha y hora, nombre/cédula del chofer y placa del vehículo.',
                              instructions: 'Valida horario permitido de mudanzas, crea el pase y avisa a garita y a la Junta.'
                            },
                            {
                              icon: '💧',
                              title: 'Reporte de Avería / Emergencia en Áreas Comunes',
                              triggerWhen: 'Cuando reportan bote de agua, falla eléctrica o avería del portón.',
                              requiredData: 'Ubicación exacta y descripción de la falla.',
                              instructions: 'Notifica de inmediato a la Junta y, si lo ordena un miembro de la Junta, contacta al proveedor de la Agenda.'
                            }
                          ].map((tpl, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                playbookDirtyRef.current = true;
                                setPlaybookForm(prev => {
                                  const currentCfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                                  const list = Array.isArray(currentCfg.customSkills) ? currentCfg.customSkills : [];
                                  return {
                                    ...prev,
                                    carlosGlobalConfig: {
                                      ...currentCfg,
                                      customSkills: [
                                        ...list,
                                        {
                                          id: `global_skill_${Date.now()}_${idx}`,
                                          icon: tpl.icon,
                                          title: tpl.title,
                                          triggerWhen: tpl.triggerWhen,
                                          requiredData: tpl.requiredData,
                                          instructions: tpl.instructions,
                                          active: true
                                        }
                                      ]
                                    }
                                  };
                                });
                              }}
                              style={{
                                background: 'rgba(99, 102, 241, 0.15)',
                                border: '1px solid rgba(99, 102, 241, 0.35)',
                                color: '#c7d2fe',
                                borderRadius: '999px',
                                padding: '0.24rem 0.6rem',
                                fontSize: '0.72rem',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              + {tpl.icon} {tpl.title}
                            </button>
                          ))}
                        </div>

                        {(playbookForm.carlosGlobalConfig?.customSkills || []).length === 0 ? (
                          <div style={{ fontSize: '0.76rem', color: '#94a3b8', fontStyle: 'italic' }}>
                            El agente opera con sus 5 Habilidades Base (#1 a #5). Usa los botones de arriba para añadir nuevas habilidades globales.
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gap: '0.65rem' }}>
                            {(playbookForm.carlosGlobalConfig?.customSkills || []).map((sk, sIdx) => (
                              <div key={sk.id || sIdx} style={{ background: '#060d18', border: '1px solid rgba(99, 102, 241, 0.4)', borderRadius: '9px', padding: '0.75rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flex: 1 }}>
                                    <input
                                      type="text"
                                      value={sk.icon || '⚡'}
                                      onChange={e => {
                                        playbookDirtyRef.current = true;
                                        const val = e.target.value;
                                        setPlaybookForm(prev => {
                                          const currentCfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                                          const list = [...(currentCfg.customSkills || [])];
                                          list[sIdx] = { ...list[sIdx], icon: val };
                                          return { ...prev, carlosGlobalConfig: { ...currentCfg, customSkills: list } };
                                        });
                                      }}
                                      style={{ width: '38px', textAlign: 'center', padding: '0.35rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                                    />
                                    <input
                                      type="text"
                                      placeholder="Nombre de la Habilidad..."
                                      value={sk.title || ''}
                                      onChange={e => {
                                        playbookDirtyRef.current = true;
                                        const val = e.target.value;
                                        setPlaybookForm(prev => {
                                          const currentCfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                                          const list = [...(currentCfg.customSkills || [])];
                                          list[sIdx] = { ...list[sIdx], title: val };
                                          return { ...prev, carlosGlobalConfig: { ...currentCfg, customSkills: list } };
                                        });
                                      }}
                                      style={{ flex: 1, padding: '0.4rem 0.6rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.82rem', fontWeight: '700' }}
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playbookDirtyRef.current = true;
                                      setPlaybookForm(prev => {
                                        const currentCfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                                        const list = (currentCfg.customSkills || []).filter((_, i) => i !== sIdx);
                                        return { ...prev, carlosGlobalConfig: { ...currentCfg, customSkills: list } };
                                      });
                                    }}
                                    style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', borderRadius: '6px', padding: '0.25rem 0.55rem', fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer' }}
                                  >
                                    🗑️ Quitar
                                  </button>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '0.5rem', marginBottom: '0.45rem' }}>
                                  <input
                                    type="text"
                                    placeholder="🎯 ¿Cuándo se activa? (Disparador)"
                                    value={sk.triggerWhen || ''}
                                    onChange={e => {
                                      playbookDirtyRef.current = true;
                                      const val = e.target.value;
                                      setPlaybookForm(prev => {
                                        const currentCfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                                        const list = [...(currentCfg.customSkills || [])];
                                        list[sIdx] = { ...list[sIdx], triggerWhen: val };
                                        return { ...prev, carlosGlobalConfig: { ...currentCfg, customSkills: list } };
                                      });
                                    }}
                                    style={{ width: '100%', padding: '0.4rem 0.55rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.78rem' }}
                                  />
                                  <input
                                    type="text"
                                    placeholder="📋 ¿Qué datos obligatorios solicita?"
                                    value={sk.requiredData || ''}
                                    onChange={e => {
                                      playbookDirtyRef.current = true;
                                      const val = e.target.value;
                                      setPlaybookForm(prev => {
                                        const currentCfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                                        const list = [...(currentCfg.customSkills || [])];
                                        list[sIdx] = { ...list[sIdx], requiredData: val };
                                        return { ...prev, carlosGlobalConfig: { ...currentCfg, customSkills: list } };
                                      });
                                    }}
                                    style={{ width: '100%', padding: '0.4rem 0.55rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.78rem' }}
                                  />
                                </div>
                                <textarea
                                  rows={2}
                                  placeholder="⚡ Acción y reglas que ejecuta el Agente..."
                                  value={sk.instructions || ''}
                                  onChange={e => {
                                    playbookDirtyRef.current = true;
                                    const val = e.target.value;
                                    setPlaybookForm(prev => {
                                      const currentCfg = prev.carlosGlobalConfig || DEFAULT_CARLOS_GLOBAL_CONFIG;
                                      const list = [...(currentCfg.customSkills || [])];
                                      list[sIdx] = { ...list[sIdx], instructions: val };
                                      return { ...prev, carlosGlobalConfig: { ...currentCfg, customSkills: list } };
                                    });
                                  }}
                                  style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.79rem' }}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* CAMPOS DE ENTRENAMIENTO Y HABILIDADES PARA SOFÍA, IMPLEMENTACIÓN, AMANDA Y NUEVOS AGENTES */}
                  {selectedAiAgentId !== 'agent_condominios_base' && (
                    <div style={{ display: 'grid', gap: '0.9rem' }}>
                      {selectedAiAgentId !== 'agent_comercial_sofia' && (
                        <div style={{ background: 'rgba(14, 165, 233, 0.07)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '12px', padding: '1rem' }}>
                          <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '800', color: '#38bdf8', marginBottom: '0.35rem' }}>
                            📜 Directrices e Instrucciones de Entrenamiento del Agente (Prompt Maestro) *
                          </label>
                          <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.76rem', color: '#94a3b8' }}>
                            Indícale paso a paso cómo debe expresarse, qué preguntas debe hacer, qué datos debe recabar y cómo debe resolver las solicitudes:
                          </p>
                          <textarea
                            rows={8}
                            required
                            placeholder="Escribe aquí las instrucciones detalladas de entrenamiento para este agente..."
                            value={agentForm.trainingInstructions ?? ''}
                            onChange={e => {
                              playbookDirtyRef.current = true;
                              const val = e.target.value;
                              setAgentForm(prev => ({ ...prev, trainingInstructions: val }));
                            }}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.35)', fontSize: '0.83rem', lineHeight: 1.5 }}
                          />
                        </div>
                      )}

                      {/* CONSTRUCTOR DE HABILIDADES (SKILLS) PARA AGENTES DEL PANEL (SOFÍA, IMPLEMENTACIÓN, AMANDA Y PERSONALIZADOS) */}
                      <div style={{ background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.38)', borderRadius: '12px', padding: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
                          <div>
                            <div style={{ fontSize: '0.88rem', fontWeight: '800', color: '#a5b4fc' }}>
                              ⚡ Habilidades (Skills) de {agentForm.shortName || agentForm.name || 'este Agente'} ({(agentForm.skills || []).length})
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                              Define y edita las habilidades específicas indicando cuándo se activan, qué datos solicitan y qué reglas ejecutan:
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              playbookDirtyRef.current = true;
                              setAgentForm(prev => ({
                                ...prev,
                                skills: [
                                  ...(Array.isArray(prev.skills) ? prev.skills : []),
                                  {
                                    id: `agent_skill_${Date.now()}`,
                                    icon: '⚡',
                                    title: 'Nueva Habilidad del Agente',
                                    triggerWhen: '',
                                    requiredData: '',
                                    instructions: '',
                                    active: true
                                  }
                                ]
                              }));
                            }}
                            style={{
                              background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
                              border: 'none',
                              color: '#fff',
                              borderRadius: '8px',
                              padding: '0.45rem 0.85rem',
                              fontSize: '0.76rem',
                              fontWeight: '800',
                              cursor: 'pointer'
                            }}
                          >
                            ➕ Agregar Habilidad a {agentForm.shortName || 'este Agente'}
                          </button>
                        </div>

                        {(agentForm.skills || []).length === 0 ? (
                          <div style={{ fontSize: '0.76rem', color: '#94a3b8', fontStyle: 'italic' }}>
                            Haz clic en &ldquo;➕ Agregar Habilidad&rdquo; para sumarle nuevas capacidades modulares a este agente.
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {(agentForm.skills || []).map((sk, sIdx) => (
                              <div
                                key={sk.id || sIdx}
                                style={{
                                  background: '#060d18',
                                  border: `1px solid ${sk.active === false ? 'rgba(148, 163, 184, 0.25)' : 'rgba(99, 102, 241, 0.45)'}`,
                                  opacity: sk.active === false ? 0.65 : 1,
                                  borderRadius: '10px',
                                  padding: '0.85rem'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flex: '1 1 260px' }}>
                                    <input
                                      type="text"
                                      value={sk.icon || '⚡'}
                                      onChange={e => {
                                        playbookDirtyRef.current = true;
                                        const val = e.target.value;
                                        setAgentForm(prev => {
                                          const list = [...(prev.skills || [])];
                                          list[sIdx] = { ...list[sIdx], icon: val };
                                          return { ...prev, skills: list };
                                        });
                                      }}
                                      style={{ width: '38px', textAlign: 'center', padding: '0.35rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                                    />
                                    <input
                                      type="text"
                                      placeholder="Nombre de la Habilidad..."
                                      value={sk.title || ''}
                                      onChange={e => {
                                        playbookDirtyRef.current = true;
                                        const val = e.target.value;
                                        setAgentForm(prev => {
                                          const list = [...(prev.skills || [])];
                                          list[sIdx] = { ...list[sIdx], title: val };
                                          return { ...prev, skills: list };
                                        });
                                      }}
                                      style={{ flex: 1, padding: '0.42rem 0.65rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.83rem', fontWeight: '800' }}
                                    />
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.73rem', fontWeight: '700', color: sk.active === false ? '#94a3b8' : '#34d399', cursor: 'pointer', padding: '0.25rem 0.5rem', borderRadius: '6px', background: sk.active === false ? 'rgba(148,163,184,0.1)' : 'rgba(16,185,129,0.12)', border: `1px solid ${sk.active === false ? 'rgba(148,163,184,0.25)' : 'rgba(16,185,129,0.35)'}` }}>
                                      <input
                                        type="checkbox"
                                        checked={sk.active !== false}
                                        onChange={e => {
                                          playbookDirtyRef.current = true;
                                          const checked = e.target.checked;
                                          setAgentForm(prev => {
                                            const list = [...(prev.skills || [])];
                                            list[sIdx] = { ...list[sIdx], active: checked };
                                            return { ...prev, skills: list };
                                          });
                                        }}
                                        style={{ accentColor: '#10b981', cursor: 'pointer' }}
                                      />
                                      {sk.active === false ? 'Pausada' : 'Activa'}
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        playbookDirtyRef.current = true;
                                        setAgentForm(prev => ({
                                          ...prev,
                                          skills: (prev.skills || []).filter((_, i) => i !== sIdx)
                                        }));
                                      }}
                                      style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', borderRadius: '6px', padding: '0.25rem 0.55rem', fontSize: '0.72rem', fontWeight: '700', cursor: 'pointer' }}
                                    >
                                      🗑️ Quitar
                                    </button>
                                  </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '0.55rem', marginBottom: '0.55rem' }}>
                                  <div>
                                    <div style={{ fontSize: '0.7rem', fontWeight: '700', color: '#94a3b8', marginBottom: '0.2rem' }}>🎯 ¿Cuándo se activa? (Disparador)</div>
                                    <input
                                      type="text"
                                      placeholder="¿Cuándo se activa?"
                                      value={sk.triggerWhen || ''}
                                      onChange={e => {
                                        playbookDirtyRef.current = true;
                                        const val = e.target.value;
                                        setAgentForm(prev => {
                                          const list = [...(prev.skills || [])];
                                          list[sIdx] = { ...list[sIdx], triggerWhen: val };
                                          return { ...prev, skills: list };
                                        });
                                      }}
                                      style={{ width: '100%', boxSizing: 'border-box', padding: '0.45rem 0.6rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.78rem' }}
                                    />
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.7rem', fontWeight: '700', color: '#94a3b8', marginBottom: '0.2rem' }}>📋 Datos a recabar / verificar</div>
                                    <input
                                      type="text"
                                      placeholder="Datos que solicita o verifica..."
                                      value={sk.requiredData || ''}
                                      onChange={e => {
                                        playbookDirtyRef.current = true;
                                        const val = e.target.value;
                                        setAgentForm(prev => {
                                          const list = [...(prev.skills || [])];
                                          list[sIdx] = { ...list[sIdx], requiredData: val };
                                          return { ...prev, skills: list };
                                        });
                                      }}
                                      style={{ width: '100%', boxSizing: 'border-box', padding: '0.45rem 0.6rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.78rem' }}
                                    />
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.7rem', fontWeight: '700', color: '#a5b4fc', marginBottom: '0.2rem' }}>⚡ Reglas de ejecución e instrucciones</div>
                                  <textarea
                                    rows={5}
                                    placeholder="⚡ Acción y reglas que ejecuta el Agente..."
                                    value={sk.instructions || ''}
                                    onChange={e => {
                                      playbookDirtyRef.current = true;
                                      const val = e.target.value;
                                      setAgentForm(prev => {
                                        const list = [...(prev.skills || [])];
                                        list[sIdx] = { ...list[sIdx], instructions: val };
                                        return { ...prev, skills: list };
                                      });
                                    }}
                                    style={{ width: '100%', boxSizing: 'border-box', padding: '0.55rem 0.65rem', borderRadius: '6px', background: '#0f172a', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.79rem', lineHeight: 1.48 }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {agentSaveFeedback && (
                    <div
                      style={{
                        marginBottom: '0.85rem',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        background:
                          agentSaveFeedback.type === 'error'
                            ? 'rgba(239, 68, 68, 0.16)'
                            : 'rgba(16, 185, 129, 0.16)',
                        border: `1px solid ${
                          agentSaveFeedback.type === 'error'
                            ? 'rgba(248, 113, 113, 0.45)'
                            : 'rgba(52, 211, 153, 0.45)'
                        }`,
                        color: agentSaveFeedback.type === 'error' ? '#fecaca' : '#a7f3d0'
                      }}
                    >
                      {agentSaveFeedback.text}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    {selectedAiAgentId === 'agent_comercial_sofia' && (
                      <button
                        type="button"
                        onClick={() => {
                          const defaultSofia = FIXED_CORE_AGENTS_FALLBACK.find(a => a.id === 'agent_comercial_sofia');
                          if (!defaultSofia) return;
                          playbookDirtyRef.current = true;
                          setPlaybookForm(prev => ({
                            ...prev,
                            customInstructions: defaultSofia.trainingInstructions
                          }));
                          setAgentForm(prev => ({
                            ...prev,
                            name: defaultSofia.name,
                            role: defaultSofia.role,
                            description: defaultSofia.description,
                            trainingInstructions: defaultSofia.trainingInstructions,
                            skills: defaultSofia.skills
                          }));
                        }}
                        style={{
                          padding: '0.65rem 1rem',
                          borderRadius: '10px',
                          border: '1px solid rgba(99, 102, 241, 0.4)',
                          background: 'rgba(99, 102, 241, 0.14)',
                          color: '#c7d2fe',
                          fontWeight: '700',
                          fontSize: '0.8rem',
                          cursor: 'pointer'
                        }}
                      >
                        ↺ Restaurar Especificación Maestra y Skills de Sofía
                      </button>
                    )}

                    {selectedAiAgentId === 'agent_condominios_base' && (
                      <button
                        type="button"
                        onClick={() => {
                          playbookDirtyRef.current = true;
                          setPlaybookForm(prev => ({
                            ...prev,
                            carlosGlobalConfig: DEFAULT_CARLOS_GLOBAL_CONFIG
                          }));
                        }}
                        style={{
                          padding: '0.65rem 1rem',
                          borderRadius: '10px',
                          border: '1px solid rgba(148, 163, 184, 0.3)',
                          background: 'rgba(255, 255, 255, 0.05)',
                          color: '#cbd5e1',
                          fontWeight: '700',
                          fontSize: '0.8rem',
                          cursor: 'pointer'
                        }}
                      >
                        ↺ Restaurar Normas Maestras por Defecto
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={savingAiAgent}
                      style={{
                        flex: 1,
                        padding: '0.85rem 1.2rem',
                        borderRadius: '10px',
                        border: 'none',
                        background:
                          selectedAiAgentId === 'agent_condominios_base'
                            ? 'linear-gradient(135deg, #10b981 0%, #0284c7 100%)'
                            : selectedAiAgentId === '__new__'
                            ? 'linear-gradient(135deg, #9333ea 0%, #6366f1 100%)'
                            : 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
                        color: '#fff',
                        fontWeight: '800',
                        fontSize: '0.9rem',
                        cursor: savingAiAgent ? 'not-allowed' : 'pointer',
                        opacity: savingAiAgent ? 0.72 : 1
                      }}
                    >
                      {savingAiAgent
                        ? '⏳ Guardando cambios...'
                        : selectedAiAgentId === '__new__'
                        ? '➕ Crear y Guardar Nuevo Agente en IA Condo'
                        : `💾 Guardar Entrenamiento de ${agentForm.shortName || agentForm.name}`}
                    </button>
                  </div>
                </form>
              </div>

              {/* SIMULADOR INTERACTIVO EN VIVO DEL AGENTE SELECCIONADO */}
              {selectedAiAgentId !== '__new__' && (
                <div style={{ background: 'rgba(15, 23, 42, 0.94)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '16px', padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#38bdf8' }}>
                        🧪 Simulador de Entrenamiento en Vivo — Prueba a {agentForm.shortName || agentForm.name}
                      </h3>
                      <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.77rem', color: '#94a3b8' }}>
                        Conversa aquí en tiempo real para comprobar cómo responde con el entrenamiento actual.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSendAgentSimMessage(null, true)}
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.4)',
                        color: '#fca5a5',
                        borderRadius: '8px',
                        padding: '0.35rem 0.75rem',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >
                      🔄 Reiniciar Chat de Prueba
                    </button>
                  </div>

                  {/* Botones de ejemplo según el agente seleccionado */}
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    {(selectedAiAgentId === 'agent_condominios_base'
                      ? [
                          'Hola, viene mi hermano a visitarme',
                          'Se llama Gabriel Sáez, viene en carro placa AB123CD por hoy, cédula 14567890',
                          '¿Tengo algún delivery o invitado activo?',
                          'Viene un delivery de Farmatodo'
                        ]
                      : selectedAiAgentId === 'agent_comercial_sofia'
                      ? [
                          'Hola, quiero información para mi condominio',
                          'Me gustaría ver el Demo, somos Residencias Los Mangos, 48 apartamentos con garita',
                          '¿Cuánto cuesta el servicio?'
                        ]
                      : selectedAiAgentId === 'agent_implementacion'
                      ? [
                          'Hola, ya aprobamos contratar IA Condo en la Junta, ¿qué datos necesitan para arrancar?',
                          'Manejamos cuota fija de $25 y tenemos cuenta en Banco Activo'
                        ]
                      : [
                          'Hola Amanda, escribo de la Junta de mi condominio, tengo una duda con la conciliación bancaria',
                          '¿Cómo configuro la frecuencia para pedir el extracto bancario?'
                        ]
                    ).map((sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={agentSimLoading}
                        onClick={() => handleSendAgentSimMessage(sample, false)}
                        style={{
                          background: 'rgba(56, 189, 248, 0.12)',
                          border: '1px solid rgba(56, 189, 248, 0.3)',
                          color: '#bae6fd',
                          borderRadius: '999px',
                          padding: '0.28rem 0.7rem',
                          fontSize: '0.74rem',
                          cursor: agentSimLoading ? 'wait' : 'pointer'
                        }}
                      >
                        💬 &ldquo;{sample}&rdquo;
                      </button>
                    ))}
                  </div>

                  <div style={{
                    maxHeight: '260px',
                    overflowY: 'auto',
                    background: 'rgba(6, 13, 24, 0.85)',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                    borderRadius: '10px',
                    padding: '0.85rem',
                    marginBottom: '0.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem'
                  }}>
                    {agentSimMessages.length === 0 ? (
                      <div style={{ color: '#64748b', fontSize: '0.8rem', textAlign: 'center', padding: '1rem 0' }}>
                        Toca uno de los mensajes de prueba arriba o escribe abajo para probar a <strong>{agentForm.shortName || agentForm.name}</strong>.
                      </div>
                    ) : (
                      agentSimMessages.map((m, idx) => (
                        <div
                          key={idx}
                          style={{
                            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                            maxWidth: '85%',
                            background: m.role === 'user' ? 'rgba(14, 165, 233, 0.22)' : 'rgba(30, 41, 59, 0.95)',
                            border: m.role === 'user' ? '1px solid rgba(56, 189, 248, 0.45)' : '1px solid rgba(148, 163, 184, 0.25)',
                            color: '#f8fafc',
                            padding: '0.55rem 0.8rem',
                            borderRadius: '10px',
                            fontSize: '0.82rem',
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.45
                          }}
                        >
                          <div style={{ fontSize: '0.7rem', fontWeight: '800', color: m.role === 'user' ? '#38bdf8' : '#34d399', marginBottom: '0.2rem' }}>
                            {m.role === 'user' ? '👤 Tú (Prueba)' : `🤖 ${agentForm.shortName || agentForm.name}`}
                          </div>
                          {m.text}
                        </div>
                      ))
                    )}
                    {agentSimLoading && (
                      <div style={{ color: '#38bdf8', fontSize: '0.78rem', fontStyle: 'italic' }}>
                        ⏳ {agentForm.shortName || agentForm.name} está respondiendo...
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      placeholder={`Escribe un mensaje para probar a ${agentForm.shortName || agentForm.name}...`}
                      value={agentSimInput}
                      onChange={e => setAgentSimInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSendAgentSimMessage(null, false);
                        }
                      }}
                      style={{ flex: 1, padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.35)', fontSize: '0.84rem' }}
                    />
                    <button
                      type="button"
                      disabled={agentSimLoading || !agentSimInput.trim()}
                      onClick={() => handleSendAgentSimMessage(null, false)}
                      style={{
                        padding: '0.65rem 1.1rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#0ea5e9',
                        color: '#fff',
                        fontWeight: '800',
                        fontSize: '0.84rem',
                        cursor: agentSimLoading ? 'wait' : 'pointer'
                      }}
                    >
                      Enviar Prueba
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* PIE DE PÁGINA FISCAL DEL PANEL DE IA CONDO */}
      <footer style={{
        marginTop: '2.5rem',
        padding: '1.25rem 1rem',
        borderTop: '1px solid rgba(148, 163, 184, 0.12)',
        textAlign: 'center',
        color: '#64748b',
        fontSize: '0.78rem',
        lineHeight: '1.5'
      }}>
        <div>
          © {new Date().getFullYear()} <strong style={{ color: '#94a3b8' }}>SOLUCIONES DIGITALES CREAPPTIVAS C.A.</strong> — RIF: <strong style={{ color: '#94a3b8' }}>J508901061</strong>
        </div>
        <div style={{ fontSize: '0.72rem', marginTop: '0.15rem' }}>
          IACONDO.COM • Todos los derechos reservados.
        </div>
      </footer>

      {/* =====================================================================
          MODAL 1 (PASO 1): REGISTRAR NUEVO LEAD MANUALMENTE DESDE EL PANEL
          ===================================================================== */}
      <dialog ref={newLeadDialogRef} aria-labelledby="new-lead-dialog-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid rgba(148,163,184,0.2)', paddingBottom: '0.75rem' }}>
          <div>
            <h2 id="new-lead-dialog-title" style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#38bdf8' }}>
              ➕ Registrar Comunidad en el Túnel de Instalación y Planes Premium
            </h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
              Asigna por zona geográfica, clasifica si es Junta o Vecino (Puente) y prepara su Demo, Carga IA Gratis o Reloj de 30 días Premium.
            </p>
          </div>
          <button
            type="button"
            onClick={() => newLeadDialogRef.current?.close()}
            style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.35)', borderRadius: '8px', padding: '0.35rem 0.7rem', cursor: 'pointer', fontWeight: '700' }}
          >
            ✕ Cerrar
          </button>
        </div>

        <form onSubmit={handleCreateManualLead} style={{ display: 'grid', gap: '0.9rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '0.75rem' }}>
            <div>
              <label htmlFor="nl-condo" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                1. Nombre del Condominio o Conjunto *
              </label>
              <input
                id="nl-condo"
                type="text"
                required
                placeholder="Ej. Residencias Altamira Suites"
                value={newLeadForm.condoName}
                onChange={e => setNewLeadForm({ ...newLeadForm, condoName: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              />
            </div>

            <div>
              <label htmlFor="nl-units" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                2. Cantidad de Viviendas (Apto/Casas) *
              </label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  id="nl-units"
                  type="text"
                  required
                  placeholder="Ej. 64"
                  value={newLeadForm.units}
                  onChange={e => setNewLeadForm({ ...newLeadForm, units: e.target.value })}
                  style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                />
                <select
                  aria-label="Tipo de vivienda"
                  value={newLeadForm.unitType}
                  onChange={e => setNewLeadForm({ ...newLeadForm, unitType: e.target.value })}
                  style={{ padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                >
                  <option value="Apartamentos">Apartamentos</option>
                  <option value="Casas">Casas / Townhouses</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.75rem' }}>
            <div>
              <label htmlFor="nl-access" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                3. ¿Tiene Control de Acceso? *
              </label>
              <select
                id="nl-access"
                value={newLeadForm.hasAccessControl}
                onChange={e => setNewLeadForm({ ...newLeadForm, hasAccessControl: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#4ade80', border: '1px solid rgba(74,222,128,0.35)', fontWeight: '600' }}
              >
                <option value="Sí (Portón / Garita)">✅ Sí tiene Portón / Garita</option>
                <option value="No">❌ Sin Control de Acceso</option>
              </select>
            </div>

            <div>
              <label htmlFor="nl-areas" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                4. Áreas Comunes Reservables (Demo)
              </label>
              <input
                id="nl-areas"
                type="text"
                placeholder="Ej. Salón de fiesta, Cancha, Parrillera"
                value={newLeadForm.reservableAreas}
                onChange={e => setNewLeadForm({ ...newLeadForm, reservableAreas: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              />
            </div>

            <div>
              <label htmlFor="nl-zone" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Ciudad y Zona Geográfica *
              </label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  id="nl-zone"
                  type="text"
                  required
                  placeholder="Ej. Caracas, Valencia..."
                  value={newLeadForm.city}
                  onChange={e => setNewLeadForm({ ...newLeadForm, city: e.target.value })}
                  style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                />
                <select
                  aria-label="Zona de Venezuela"
                  value={newLeadForm.zone}
                  onChange={e => setNewLeadForm({ ...newLeadForm, zone: e.target.value })}
                  style={{ maxWidth: '155px', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.35)', fontSize: '0.76rem' }}
                >
                  <option value="">Auto-detectar</option>
                  {VENEZUELA_ZONES.map(z => (
                    <option key={z.id} value={z.id}>{z.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '0.75rem', padding: '0.7rem', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(192, 132, 252, 0.3)' }}>
            <div>
              <label htmlFor="nl-comm-role" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#e9d5ff', marginBottom: '0.25rem' }}>
                🏛️ Rol en la Comunidad
              </label>
              <select
                id="nl-comm-role"
                value={newLeadForm.communityRole}
                onChange={e => setNewLeadForm({ ...newLeadForm, communityRole: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              >
                <option value="junta">🏛️ Junta Directiva / Administrador</option>
                <option value="vecino">🏡 Vecino (Hacer Puente con su Junta)</option>
              </select>
            </div>

            <div>
              <label htmlFor="nl-init-status" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#e9d5ff', marginBottom: '0.25rem' }}>
                🚀 Etapa Inicial en el Túnel
              </label>
              <select
                id="nl-init-status"
                value={newLeadForm.initialStatus}
                onChange={e => setNewLeadForm({ ...newLeadForm, initialStatus: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#c084fc', border: '1px solid rgba(192,132,252,0.35)', fontWeight: '700' }}
              >
                <option value="pendiente">1. Lead / Diagnóstico Inicial</option>
                <option value="visita_demo">2. Demo Personalizado / Puente Junta</option>
                <option value="carga_ia">3. Subiendo Archivos con IA / Alta Gratis</option>
                <option value="prueba_ia_30d">4. Ya Instalado • Iniciar 30d IA Gratis</option>
              </select>
            </div>

            <div>
              <label htmlFor="nl-mrr" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#34d399', marginBottom: '0.25rem' }}>
                💰 MRR Estimado ($ USD/mes)
              </label>
              <input
                id="nl-mrr"
                type="number"
                min="0"
                step="1"
                placeholder="Ej. 45"
                value={newLeadForm.estimatedMonthlyFeeUsd}
                onChange={e => setNewLeadForm({ ...newLeadForm, estimatedMonthlyFeeUsd: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#34d399', border: '1px solid rgba(16,185,129,0.35)', fontWeight: '700' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '0.75rem' }}>
            <div>
              <label htmlFor="nl-client" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Persona de Contacto *
              </label>
              <input
                id="nl-client"
                type="text"
                required
                placeholder="Nombre y Apellido"
                value={newLeadForm.clientName}
                onChange={e => setNewLeadForm({ ...newLeadForm, clientName: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              />
            </div>

            <div>
              <label htmlFor="nl-phone" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Teléfono / WhatsApp *
              </label>
              <input
                id="nl-phone"
                type="tel"
                inputMode="tel"
                required
                placeholder="Ej. +584141234567"
                value={newLeadForm.clientPhone}
                onChange={e => setNewLeadForm({ ...newLeadForm, clientPhone: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              />
            </div>

            <div>
              <label htmlFor="nl-email" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Correo Electrónico
              </label>
              <input
                id="nl-email"
                type="email"
                placeholder="contacto@condominio.com"
                value={newLeadForm.email}
                onChange={e => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              />
            </div>
          </div>

          <div className="panel-3col-grid" style={{ padding: '0.75rem', background: 'rgba(14, 165, 233, 0.1)', borderRadius: '10px', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
            <div>
              <label htmlFor="nl-date" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#38bdf8', marginBottom: '0.25rem' }}>
                📅 Fecha para Llamar / Contactar
              </label>
              <input
                id="nl-date"
                type="date"
                value={newLeadForm.contactDate}
                onChange={e => setNewLeadForm({ ...newLeadForm, contactDate: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              />
            </div>

            <div>
              <label htmlFor="nl-time" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#38bdf8', marginBottom: '0.25rem' }}>
                ⏰ Hora del Contacto
              </label>
              <input
                id="nl-time"
                type="time"
                value={newLeadForm.contactTime}
                onChange={e => setNewLeadForm({ ...newLeadForm, contactTime: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              />
            </div>

            <div>
              <label htmlFor="nl-channel" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#38bdf8', marginBottom: '0.25rem' }}>
                📱 Vía de Contacto Concertada
              </label>
              <select
                id="nl-channel"
                value={newLeadForm.contactChannel}
                onChange={e => setNewLeadForm({ ...newLeadForm, contactChannel: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
              >
                <option value="llamada">📞 Llamada Telefónica</option>
                <option value="whatsapp">💬 Mensaje de WhatsApp</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="nl-notes" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
              Notas o Requerimientos del Condominio
            </label>
            <textarea
              id="nl-notes"
              rows={2}
              placeholder="Ej. Junta de condominio interesada en automatizar recibos y conciliación bancaria..."
              value={newLeadForm.notes}
              onChange={e => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
              style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.25rem' }}>
            <button
              type="button"
              onClick={() => newLeadDialogRef.current?.close()}
              style={{ padding: '0.7rem 1.2rem', borderRadius: '8px', background: 'rgba(148,163,184,0.15)', color: '#cbd5e1', border: 'none', fontWeight: '700', cursor: 'pointer' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{ padding: '0.7rem 1.4rem', borderRadius: '8px', background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)', color: '#fff', border: 'none', fontWeight: '800', cursor: 'pointer' }}
            >
              🚀 Crear Lead, Asignar por Zona y Enviar Alerta al Celular
            </button>
          </div>
        </form>
      </dialog>

      {/* =====================================================================
          MODAL 2 (PASOS 5 Y 6): LLAMADA + TRANSCRIPCIÓN EN VIVO CON IA +
          RESULTADO DEL CONTACTO Y RE-AGENDAMIENTO EN EL CALENDARIO DEL AGENTE
          ===================================================================== */}
      <dialog ref={outcomeDialogRef} aria-labelledby="outcome-dialog-title">
        {activeOutcomeCall && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid rgba(148,163,184,0.2)', paddingBottom: '0.75rem' }}>
              <div>
                <h2 id="outcome-dialog-title" style={{ margin: 0, fontSize: '1.18rem', fontWeight: '800', color: '#38bdf8' }}>
                  📞 Contacto Comercial, Transcripción IA y Resultado — {activeOutcomeCall.condoName || 'Condominio'}
                </h2>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '0.25rem' }}>
                  👤 Contacto: <strong>{activeOutcomeCall.clientName || 'Interesado'}</strong> • 📱 Teléfono: <strong>+{String(activeOutcomeCall.clientPhone || activeOutcomeCall.phone || '').replace(/[^0-9]/g, '')}</strong> • 🏘️ {activeOutcomeCall.units || 'Por confirmar'} unid.
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isRecordingSpeech && speechRecRef.current) {
                    try { speechRecRef.current.stop(); } catch { /* ignore */ }
                    setIsRecordingSpeech(false);
                  }
                  outcomeDialogRef.current?.close();
                }}
                style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.35)', borderRadius: '8px', padding: '0.35rem 0.7rem', cursor: 'pointer', fontWeight: '700' }}
              >
                ✕ Cerrar
              </button>
            </div>

            {/* SECCIÓN SUPERIOR (PASO 6): TRANSCRIPCIÓN DE LA LLAMADA EN VIVO O SUBIDA DE AUDIO + RESUMEN IA */}
            <div style={{
              padding: '1rem',
              borderRadius: '12px',
              background: 'rgba(88, 28, 135, 0.18)',
              border: '1px solid rgba(192, 132, 252, 0.4)',
              marginBottom: '1.1rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: '800', color: '#e9d5ff' }}>
                  🎙️ PASO 6: TRANSCRIPCIÓN DE LA LLAMADA Y EXTRACCIÓN DE RESUMEN CON IA (GEMINI FLASH)
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleToggleLiveTranscription}
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: '8px',
                      border: 'none',
                      background: isRecordingSpeech ? '#ef4444' : '#9333ea',
                      color: '#fff',
                      fontWeight: '800',
                      fontSize: '0.78rem',
                      cursor: 'pointer'
                    }}
                  >
                    {isRecordingSpeech ? '🛑 Detener Transcripción en Vivo (Grabando...)' : '🎙️ Iniciar Transcripción por Micrófono'}
                  </button>

                  <label style={{
                    padding: '0.45rem 0.85rem',
                    borderRadius: '8px',
                    background: 'rgba(56, 189, 248, 0.2)',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    color: '#38bdf8',
                    fontWeight: '700',
                    fontSize: '0.76rem',
                    cursor: 'pointer'
                  }}>
                    🎧 Subir Grabación de Audio
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUploadForAi}
                      style={{ display: 'none' }}
                    />
                  </label>

                  <button
                    type="button"
                    disabled={aiTranscribing}
                    onClick={handleGenerateAiSummary}
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(74, 222, 128, 0.5)',
                      background: 'rgba(22, 163, 74, 0.25)',
                      color: '#4ade80',
                      fontWeight: '800',
                      fontSize: '0.78rem',
                      cursor: 'pointer'
                    }}
                  >
                    {aiTranscribing ? '⏳ Procesando con Gemini IA...' : '🧠 Extraer Resumen Ejecutivo con IA'}
                  </button>
                </div>
              </div>

              <div className="panel-2col-grid">
                <div>
                  <label htmlFor="oc-transcript" style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                    Transcripción completa de la conversación (o dicta / pega aquí):
                  </label>
                  <textarea
                    id="oc-transcript"
                    rows={4}
                    placeholder="Pulsa 'Iniciar Transcripción por Micrófono' durante la llamada en altavoz o escribe aquí lo conversado con el cliente..."
                    value={outcomeForm.rawTranscript}
                    onChange={e => setOutcomeForm({ ...outcomeForm, rawTranscript: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)', fontSize: '0.78rem' }}
                  />
                </div>

                <div>
                  <label htmlFor="oc-aisummary" style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#e9d5ff', marginBottom: '0.25rem' }}>
                    🧠 Resumen Ejecutivo extraído por IA (Acuerdos, Dudas y Compromisos):
                  </label>
                  <textarea
                    id="oc-aisummary"
                    rows={4}
                    placeholder="Al pulsar 'Extraer Resumen Ejecutivo con IA', Gemini Flash resumirá aquí todos los puntos clave de la llamada..."
                    value={outcomeForm.aiSummary}
                    onChange={e => setOutcomeForm({ ...outcomeForm, aiSummary: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#f3e8ff', border: '1px solid rgba(192,132,252,0.4)', fontSize: '0.78rem' }}
                  />
                </div>
              </div>
            </div>

            {/* SECCIÓN INFERIOR (PASO 5): RESULTADO DEL CONTACTO Y RE-AGENDAMIENTO AUTOMÁTICO */}
            <form onSubmit={handleSubmitContactOutcome} style={{ display: 'grid', gap: '0.85rem' }}>
              <div className="panel-1-2-grid">
                <div>
                  <label htmlFor="oc-method" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                    Vía del Contacto Realizado
                  </label>
                  <select
                    id="oc-method"
                    value={outcomeForm.contactMethod}
                    onChange={e => setOutcomeForm({ ...outcomeForm, contactMethod: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                  >
                    <option value="llamada">📞 Llamada Telefónica</option>
                    <option value="whatsapp">💬 Conversación por WhatsApp</option>
                    <option value="videollamada">💻 Videollamada / Demo en Vivo</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="oc-outcome" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: '#4ade80', marginBottom: '0.25rem' }}>
                    ¿Cuál fue el Resultado de este Contacto? (Paso 5 y Actualización del Túnel Paso 7) *
                  </label>
                  <select
                    id="oc-outcome"
                    value={outcomeForm.outcome}
                    onChange={e => setOutcomeForm({ ...outcomeForm, outcome: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#060d18', color: '#4ade80', border: '1px solid rgba(74, 222, 128, 0.45)', fontWeight: '700' }}
                  >
                    {CONTACT_OUTCOME_OPTIONS.map(opt => (
                      <option key={opt.id} value={opt.id}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* RE-AGENDAMIENTO EN LA AGENDA DEL AGENTE */}
              <div style={{
                padding: '0.85rem',
                borderRadius: '10px',
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.4)'
              }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#fbbf24', marginBottom: '0.45rem' }}>
                  📅 ¿Requiere volver a contactar o agendar el Demo / Seguimiento? (Genera alarma .ics y notificación al celular):
                </div>
                <div className="panel-3col-grid">
                  <div>
                    <label htmlFor="oc-nextdate" style={{ display: 'block', fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '0.2rem' }}>
                      Fecha del Próximo Contacto
                    </label>
                    <input
                      id="oc-nextdate"
                      type="date"
                      value={outcomeForm.nextContactDate}
                      onChange={e => setOutcomeForm({ ...outcomeForm, nextContactDate: e.target.value })}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                    />
                  </div>

                  <div>
                    <label htmlFor="oc-nexttime" style={{ display: 'block', fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '0.2rem' }}>
                      Hora del Próximo Contacto
                    </label>
                    <input
                      id="oc-nexttime"
                      type="time"
                      value={outcomeForm.nextContactTime}
                      onChange={e => setOutcomeForm({ ...outcomeForm, nextContactTime: e.target.value })}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                    />
                  </div>

                  <div>
                    <label htmlFor="oc-nextchan" style={{ display: 'block', fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '0.2rem' }}>
                      Medio para el Próximo Contacto
                    </label>
                    <select
                      id="oc-nextchan"
                      value={outcomeForm.nextContactChannel}
                      onChange={e => setOutcomeForm({ ...outcomeForm, nextContactChannel: e.target.value })}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                    >
                      <option value="llamada">📞 Llamar por Teléfono</option>
                      <option value="whatsapp">💬 Escribir por WhatsApp</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="panel-2col-grid">
                <div>
                  <label htmlFor="oc-notes" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                    Observaciones adicionales del Agente Comercial
                  </label>
                  <input
                    id="oc-notes"
                    type="text"
                    placeholder="Ej. Solicitaron propuesta formal para presentar el jueves..."
                    value={outcomeForm.notes}
                    onChange={e => setOutcomeForm({ ...outcomeForm, notes: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                  />
                </div>

                <div>
                  <label htmlFor="oc-nexttask" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.25rem' }}>
                    Próxima Tarea Obligatoria (Se actualiza automáticamente o personalízala)
                  </label>
                  <input
                    id="oc-nexttask"
                    type="text"
                    placeholder="Se generará automáticamente según el resultado si lo dejas en blanco"
                    value={outcomeForm.nextTask}
                    onChange={e => setOutcomeForm({ ...outcomeForm, nextTask: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#060d18', color: '#fff', border: '1px solid rgba(148,163,184,0.3)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() => outcomeDialogRef.current?.close()}
                  style={{ padding: '0.7rem 1.2rem', borderRadius: '8px', background: 'rgba(148,163,184,0.15)', color: '#cbd5e1', border: 'none', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{ padding: '0.7rem 1.5rem', borderRadius: '8px', background: 'linear-gradient(135deg, #10b981 0%, #0284c7 100%)', color: '#fff', border: 'none', fontWeight: '800', cursor: 'pointer' }}
                >
                  ✅ Guardar Resultado, Transcripción IA y Actualizar Túnel CRM / Agenda
                </button>
              </div>
            </form>
          </div>
        )}
      </dialog>

      {showWaReconnectModal && (
        <div
          onClick={() => setShowWaReconnectModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(2, 6, 23, 0.78)',
            backdropFilter: 'blur(6px)',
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
              maxWidth: '460px',
              background: '#0f172a',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              borderRadius: '18px',
              padding: '1.35rem',
              color: '#f8fafc',
              boxShadow: '0 24px 60px rgba(0,0,0,0.6)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <strong style={{ fontSize: '1.05rem' }}>📱 Conexión WhatsApp IA Condo</strong>
              <button
                type="button"
                onClick={() => setShowWaReconnectModal(false)}
                style={{
                  background: 'rgba(148,163,184,0.15)',
                  border: 'none',
                  color: '#cbd5e1',
                  borderRadius: '8px',
                  padding: '0.3rem 0.6rem',
                  cursor: 'pointer',
                  fontWeight: 700
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '12px',
                background: waStatus?.whatsapp_status === 'connected' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.12)',
                border: `1px solid ${waStatus?.whatsapp_status === 'connected' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.35)'}`,
                marginBottom: '1rem',
                fontSize: '0.86rem'
              }}
            >
              <div style={{ fontWeight: 800, marginBottom: '0.25rem' }}>
                Estado actual:{' '}
                {waStatus?.whatsapp_status === 'connected'
                  ? '🟢 Conectado 24/7'
                  : waStatus?.whatsapp_status === 'qr_ready'
                  ? '📸 Código QR listo para escanear'
                  : '⏳ Sincronizando / Desconectado'}
              </div>
              {waStatus?.whatsapp_connected_user && waStatus?.whatsapp_status === 'connected' && (
                <div style={{ fontSize: '0.8rem', color: '#a7f3d0' }}>
                  Línea activa: <strong>{waStatus.whatsapp_connected_user}</strong>
                </div>
              )}
              {waStatus?.error && (
                <div style={{ fontSize: '0.78rem', color: '#fca5a5', marginTop: '0.25rem' }}>
                  Detalle: {waStatus.error}
                </div>
              )}
            </div>

            {waStatus?.whatsapp_status !== 'connected' && waStatus?.whatsapp_qr_data_url ? (
              <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '0.6rem' }}>
                  Abre WhatsApp en el teléfono principal → <strong>Dispositivos vinculados</strong> → <strong>Vincular un dispositivo</strong> y escanea este QR:
                </div>
                <img
                  src={waStatus.whatsapp_qr_data_url}
                  alt="Código QR WhatsApp IA Condo"
                  style={{
                    width: '230px',
                    height: '230px',
                    background: '#fff',
                    padding: '10px',
                    borderRadius: '14px',
                    display: 'inline-block'
                  }}
                />
              </div>
            ) : waStatus?.whatsapp_status !== 'connected' ? (
              <div style={{ textAlign: 'center', padding: '1rem', borderRadius: '12px', background: 'rgba(15, 23, 42, 0.6)', border: '1px dashed rgba(148,163,184,0.3)', marginBottom: '1rem', fontSize: '0.82rem', color: '#94a3b8' }}>
                Si el código QR no aparece automáticamente en unos segundos, presiona <strong>⚡ Generar Nuevo QR / Reconectar</strong>.
              </div>
            ) : null}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', justifyContent: 'space-between' }}>
              <button
                type="button"
                onClick={refreshWaStatus}
                style={{
                  flex: '1 1 140px',
                  padding: '0.65rem 0.9rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(148,163,184,0.35)',
                  background: 'transparent',
                  color: '#e2e8f0',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer'
                }}
              >
                🔄 Actualizar Estado
              </button>
              <button
                type="button"
                onClick={handleResetWaSession}
                disabled={waResetting}
                style={{
                  flex: '1 1 180px',
                  padding: '0.65rem 0.9rem',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  cursor: waResetting ? 'not-allowed' : 'pointer',
                  opacity: waResetting ? 0.65 : 1
                }}
              >
                {waResetting ? '⏳ Reiniciando...' : '⚡ Generar Nuevo QR / Reconectar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
