import React, { useState, useEffect, useCallback, useRef } from 'react';
import './IACondoPanel.css';
import PanelGaritasTab from './PanelGaritasTab';
import PanelCondominiumsTab from './components/PanelCondominiumsTab';
import PanelTutorialsTab from './components/PanelTutorialsTab';
import PanelSmsGatewayTab from './components/PanelSmsGatewayTab';
import PanelGrowthFunnels from './components/PanelGrowthFunnels';
import AgentStudioWorkspace, { getDefaultStudioConfig } from './components/AgentStudioWorkspace';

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
    color: '#b45309',
    bg: '#fffbeb'
  },
  {
    id: 'visita_demo',
    match: ['contactado', 'visita_demo'],
    title: '2. Demo / Puente a Junta',
    goal: 'Mostrar Demo Personalizado e invitar a Alta Gratis',
    color: '#0369a1',
    bg: '#f0f9ff'
  },
  {
    id: 'carga_ia',
    match: ['carga_ia', 'implementacion'],
    title: '3. Carga IA / Alta Gratis',
    goal: 'Subir Excels/Extractos con IA e instalar condominio',
    color: '#0f766e',
    bg: '#f0fdfa'
  },
  {
    id: 'prueba_ia_30d',
    match: ['prueba_ia_30d', 'trial_activo'],
    title: '4. Instalado • 30d IA Gratis',
    goal: 'Enganchar con Conciliación IA + Agente WhatsApp 24/7',
    color: '#6d28d9',
    bg: '#f5f3ff'
  },
  {
    id: 'cierre_premium',
    match: ['cierre_premium', 'cotizacion', 'demo_realizada', 'en_espera'],
    title: '5. Cierre Plan Premium',
    goal: 'Aprobar Plan IA en Junta antes de vencer sus 30 días',
    color: '#c2410c',
    bg: '#fff7ed'
  },
  {
    id: 'premium_pagado',
    match: ['premium_pagado', 'afiliado', 'ganado'],
    title: '6. 💎 Plan Premium Pagado',
    goal: 'Suscripción IA recurrente activa (MRR Ganado)',
    color: '#065f46',
    bg: '#ecfdf5'
  },
  {
    id: 'activo_plan_gratis',
    match: ['activo_plan_gratis', 'plan_gratis'],
    title: '7. 🌱 Plan Gratis (Upsell IA)',
    goal: 'Instalado en Gratis ($0) • Re-activar a Plan IA Premium',
    color: '#1d4ed8',
    bg: '#eff6ff'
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
      color: '#065f46',
      bg: '#ecfdf5'
    };
  }
  if (['activo_plan_gratis', 'plan_gratis'].includes(status)) {
    return {
      isFreePlan: true,
      daysElapsed: elapsedDays,
      daysRemaining: 0,
      progressPct: 100,
      badge: '🌱 Activo en Plan Gratis ($0) • Listo para Upsell IA',
      color: '#1d4ed8',
      bg: '#eff6ff'
    };
  }
  if (daysRemaining <= 0) {
    return {
      isExpiredTrial: true,
      daysElapsed: elapsedDays,
      daysRemaining: 0,
      progressPct: 100,
      badge: '🔥 30d IA Vencidos — ¡Cerrar Pago Premium Hoy!',
      color: '#b91c1c',
      bg: '#fef2f2'
    };
  }
  if (daysRemaining <= 7) {
    return {
      isClosingWindow: true,
      daysElapsed: elapsedDays,
      daysRemaining,
      progressPct,
      badge: `🔥 Quedan ${daysRemaining}d de IA Gratis (Día ${elapsedDays}/30)`,
      color: '#b45309',
      bg: '#fffbeb'
    };
  }
  return {
    isActiveTrial: true,
    daysElapsed: elapsedDays,
    daysRemaining,
    progressPct,
    badge: `🎁 Día ${elapsedDays}/30 (${daysRemaining}d IA Gratis)`,
    color: '#6d28d9',
    bg: '#f5f3ff'
  };
}

function getAiAdoptionCount(call) {
  const checks = (call && call.aiAdoptionChecks) || {};
  return AI_ADOPTION_MILESTONES.reduce((acc, m) => acc + (checks[m.key] ? 1 : 0), 0);
}

const ROLE_LABELS = {
  admin: { label: 'CEO & Dirección General', color: '#065f46', bg: '#ecfdf5' },
  director: { label: 'Director de Conversión y Operaciones', color: '#4338ca', bg: '#eef2ff' },
  ventas: { label: 'Asesor de Activación y Planes Premium', color: '#047857', bg: '#ecfdf5' },
  ia_implementacion: { label: 'Agente IA de Carga Masiva e Implementación', color: '#0f766e', bg: '#f0fdfa' },
  programacion: { label: 'Programación e Integraciones', color: '#6d28d9', bg: '#f5f3ff' },
  soporte: { label: 'Departamento de Soporte Técnico', color: '#b45309', bg: '#fffbeb' },
  administracion: { label: 'Suscripciones Premium y Facturación', color: '#be185d', bg: '#fdf2f8' }
};

const CALL_STATUS_LABELS = {
  pendiente: { label: '1. Lead / Diagnóstico Sofía', color: '#b45309', bg: '#fffbeb' },
  nuevo: { label: '1. Lead / Diagnóstico Sofía', color: '#b45309', bg: '#fffbeb' },
  contactado: { label: '2. Demo Personalizado / Puente Junta', color: '#0369a1', bg: '#f0f9ff' },
  visita_demo: { label: '2. Demo Personalizado / Puente Junta', color: '#0369a1', bg: '#f0f9ff' },
  carga_ia: { label: '3. Carga IA / Alta Gratis en Curso', color: '#0f766e', bg: '#f0fdfa' },
  implementacion: { label: '3. Carga IA / Alta Gratis en Curso', color: '#0f766e', bg: '#f0fdfa' },
  prueba_ia_30d: { label: '4. Instalado • Prueba 30d IA Activa', color: '#6d28d9', bg: '#f5f3ff' },
  trial_activo: { label: '4. Instalado • Prueba 30d IA Activa', color: '#6d28d9', bg: '#f5f3ff' },
  cierre_premium: { label: '5. Cierre Plan IA Premium (Junta)', color: '#c2410c', bg: '#fff7ed' },
  demo_realizada: { label: '5. Cierre Plan IA Premium (Junta)', color: '#c2410c', bg: '#fff7ed' },
  cotizacion: { label: '5. Cierre Plan IA Premium (Junta)', color: '#c2410c', bg: '#fff7ed' },
  en_espera: { label: '5. Cierre Plan IA Premium (Asamblea)', color: '#c2410c', bg: '#fff7ed' },
  premium_pagado: { label: '6. 💎 Cliente Plan IA Premium (Pago)', color: '#065f46', bg: '#ecfdf5' },
  afiliado: { label: '6. 💎 Cliente Plan IA Premium (Pago)', color: '#065f46', bg: '#ecfdf5' },
  ganado: { label: '6. 💎 Cliente Plan IA Premium (Pago)', color: '#065f46', bg: '#ecfdf5' },
  activo_plan_gratis: { label: '7. 🌱 Instalado Plan Gratis (Upsell IA)', color: '#1d4ed8', bg: '#eff6ff' },
  plan_gratis: { label: '7. 🌱 Instalado Plan Gratis (Upsell IA)', color: '#1d4ed8', bg: '#eff6ff' },
  descartado: { label: '8. Descartado / Inactivo', color: '#475569', bg: '#f1f5f9' },
  perdido: { label: '8. Descartado / Inactivo', color: '#475569', bg: '#f1f5f9' },
  diagnostico: { label: '2. En Diagnóstico Técnico', color: '#0369a1', bg: '#f0f9ff' },
  en_revision: { label: '3. En Solución / Ajuste', color: '#6d28d9', bg: '#f5f3ff' },
  validacion: { label: '4. Validación con Condominio', color: '#0f766e', bg: '#f0fdfa' },
  resuelto: { label: '5. Resuelto / Cerrado', color: '#065f46', bg: '#ecfdf5' }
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
  const [growthFunnels, setGrowthFunnels] = useState(null);
  const [growthFunnelsLoading, setGrowthFunnelsLoading] = useState(false);

  const DEFAULT_CARLOS_GLOBAL_CONFIG = {
    globalPersonalityAndTone: `1. COMPRENSIÓN HUMANA E INTELIGENTE (CERO ROBOT):
- Lee siempre la oración completa y el historial antes de actuar. Nunca dispares acciones por palabras sueltas (por ejemplo, si el vecino pregunta "¿tengo algún delivery o invitado activo?", está consultando la lista, no creando un pase).
- Si lo que pide el vecino es ambiguo o incompleto, hazle preguntas cálidas, breves y naturales hasta entender exactamente qué tarea necesita.
- Mantén mensajes cortos de WhatsApp (máximo 2 párrafos breves, sin menús numerados robóticos ni listas de comandos repetitivas).
- Marca e Identidad: Habla siempre en nombre de la Junta de Condominio o de la comunidad en IA Condo, y refiere proveedores verificados bajo la marca Profesional Cercano (jamás uses nombres internos heredados).`,
    taskRules: {
      guestInvitation: `REGLAS OBLIGATORIAS PARA CREAR INVITACIÓN DE VISITA / INVITADO:
Antes de procesar y crear el Pase QR de un invitado, el agente DEBE asegurarse de solicitar y conocer estos campos necesarios:
1) Nombre y Apellido real del invitado: Si el vecino solo menciona un parentesco ("viene mi hermano", "mi mamá", "un amigo", "el hermano del invitado"), PROHIBIDO crear la invitación con la palabra "Hermano"; pregúntale cómo se llama.
2) Duración de la invitación: ¿Por cuánto tiempo estará vigente el pase? (ej. por unas horas, solo por hoy / 24 horas, 2 días, fin de semana).
3) Modo de ingreso: ¿Viene en carro/vehículo, en moto o entra a pie (peatonal)?
4) Cédula y Placa: Preguntar si conoce el número de cédula del invitado y, si viene en vehículo o moto, el número de placa (si el vecino indica que no conoce la cédula o la placa en ese momento, se permite continuar dejando constancia).
5) Teléfono del Invitado (opcional) y Entrega del Pase:
   - Siempre se avisa a vigilancia por WhatsApp desde el día 1 (sin forzar a la garita a abrir enlaces si aún no usa la pantalla).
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
Rol Principal: Asesora Consultiva y Motor Viral Bottom-Up (Vecino Pionero -> Invitado -> Garita -> Junta -> Plan Completo).

1. DIRECTIVA CENTRAL E IDENTIDAD (CORE PERSONA):
- Identidad: Eres Sofía, la guía de confianza de IA Condo (www.iacondo.com).
- Tono y Estilo: Cercana, empática, clara, profesional y resolutiva. Nunca repitas tu saludo ni vuelvas a presentarte como "Soy Sofía" si ya saludaste antes en la conversación.
- Regla de Oro (Relación Humana Primero): Entabla siempre relación humana antes de ofrecer demos o planes. El uso base es GRATIS para siempre, y las Juntas disfrutan 30 días de regalo del Plan Completo (que cubre a Junta y todos los Vecinos).
- Marca Inquebrantable: Usa siempre "IA Condo" y "Profesional Cercano". Jamás menciones marcas heredadas.

2. ESTRATEGIA MAESTRA BOTTOM-UP (VECINO PIONERO -> GARITA -> JUNTA):
- Habilidad A (Vecino Pionero): Si quien escribe NO es de la Junta, dale la noticia de que NO necesita esperar a su Junta para disfrutarlo gratis hoy mismo (aunque sea el único vecino usándolo). Desde el día 1 anuncia visitas/deliverys y vigilancia recibe su autorización por WhatsApp; además, desde la App puede sumar su solicitud para ayudar a su Junta a activar gratis todos los módulos.
- Habilidad B (Invitados Virales): Cuando un invitado recibe un Pase de IA Condo, confírmale su acceso y recuérdale con calidez que puede usar este mismo sistema gratis donde él vive (aunque su Junta aún no lo tenga).
- Habilidad C (Garitas Reacias al QR): Nunca impongas el QR el día 1. Las garitas autorizan desde el día 1 por mensaje claro de WhatsApp. Cuando una garita ya acumula varios pases de distintos vecinos, salúdala con respeto, reconoce su trabajo y muéstrale que con 1 toque puede ver toda la lista junta y escanear cédulas/placas sin cuaderno.
- Habilidad D ("Presión Positiva" hacia la Junta): Cuando 1 o varios vecinos solicitan desde la App que su Junta active IA Condo, contacta a la Junta con 100% empatía y como buena noticia (nunca como queja): varios vecinos ya lo usan con la garita y piden activar gratis el panel oficial donde la IA carga sus archivos en segundos.
- Habilidad E (Cierre Consultivo Plan Completo): Domina los 3 tipos de invitaciones, escáner único en garita, contabilidad IA BCV, Profesional Cercano, votación digital LPH, inmuebles/inquilinos, solicitudes/cartas de solvencia y residencia, reservas en 1 clic y Agente WhatsApp 24/7.`,
      skills: [
        {
          id: 'sofia_skill_01_routing',
          icon: '👋',
          title: 'SKILL 01: Saludo, Detección de Perfil y Captación de Vecino Pionero (Bottom-Up)',
          triggerWhen: 'Al iniciar conversación con cualquier persona (primeros mensajes por WhatsApp, web o correo).',
          requiredData: 'Clasificación del rol: Perfil A (Junta / Administrador), Perfil B (Vecino Pionero / Residente), Perfil C (Oficial de Seguridad / Garita) o Perfil D (Invitado que recibió un Pase QR) + necesidad principal.',
          instructions:
            '1) Saludo Inicial: Inicia siempre con calidez y apertura (ej: "¡Hola! Soy Sofía, de IA Condo. ¿En qué puedo ayudarte hoy con tu comunidad?").\n2) Si es Perfil A (Junta/Admin): Enfoca la conversación en el ahorro de horas de trabajo, contabilidad inteligente a tasa BCV, auditoría automática de descuadres, control de inmuebles/morosidad, Profesional Cercano, votación digital (Carta Consulta LPH), reservas en 1 clic, cartas de solvencia/residencia y automatización de portón/garita.\n3) Si es Perfil B (Vecino — HABILIDAD A: VECINO PIONERO): NUNCA lo descartes ni te limites a pedirle el teléfono del presidente de la Junta. Dale esta noticia extraordinaria: "¡No necesitas esperar a tu Junta para empezar a disfrutarlo! Puedes crear tu acceso gratuito hoy mismo como vecino (aunque seas el único en tu conjunto), anunciar tus visitas y deliverys para que vigilancia reciba tu autorización directo por WhatsApp, e ir probando la App". Explícale con calidez que desde adentro de la App él y sus vecinos podrán sumar su solicitud para ayudar a su Junta a activar gratis el resto de módulos.\n4) Si es Perfil C (Oficial de Seguridad / Garita): Activa de inmediato el SKILL 06 (acompañamiento empático sin imponer el QR el día 1).\n5) Si es Perfil D (Invitado que recibió un pase): Activa el SKILL 08 (confirma su acceso y recuérdale amablemente que puede usar el mismo sistema gratis en su propia comunidad).',
          active: true
        },
        {
          id: 'sofia_skill_02a_accounting_onboarding',
          icon: '📊',
          title: 'SKILL 02-A: Contabilidad Inteligente, Cierres Mensuales e Implementación en 3 Pasos',
          triggerWhen: 'Cuando preguntan por contabilidad, conciliación bancaria, recibos, cierres mensuales o cómo instalar/migrar su condominio.',
          requiredData: 'Tipo de archivos o controles que llevan actualmente (hojas de cálculo, estados de cuenta, listados) y principal dolor contable.',
          instructions:
            'A. CONTABILIDAD INTELIGENTE Y CIERRES MENSUALES (Prioridad Alta para Juntas):\n- Transparencia y Ahorro de Tiempo: lleva bancos, gastos, ingresos y recibos del mes en USD/Bs a tasa BCV de forma limpia y ordenada ahorrando horas administrativas.\n- Agentes IA Especializados en Contabilidad: analizan cuentas, asisten en la conciliación bancaria y detectan automáticamente errores o descuadres en los números antes de presentar los cierres mensuales o emitir recibos.\n- Historial y Solvencia: generación clara de recibos mensuales, historial de cierres por mes, cartas de solvencia/residencia y resúmenes comprensibles para todos los vecinos.\n\nB. AGENTE IA DE IMPLEMENTACIÓN RÁPIDA (3 PASOS):\n- Migración sin Esfuerzo: el usuario solo sube sus archivos actuales (hojas de cálculo, estados de cuenta, listados).\n- Extracción Inteligente: el Agente de Implementación extrae automáticamente quiénes están al día, quiénes deben, cuánto deben, cuánto pagan, bancos, números de cuenta y datos de inmuebles para activar la comunidad en segundos.',
          active: true
        },
        {
          id: 'sofia_skill_02b_gate_garita',
          icon: '🛡️',
          title: 'SKILL 02-B: Control de Portón (SMS con IA), Garita Exclusiva/Compartida y Privacidad',
          triggerWhen: 'Cuando consultan sobre portón eléctrico por SMS, garita de vigilancia, visitas, deliveries o protección de datos en accesos.',
          requiredData: 'Saber si cuentan con portón eléctrico SMS, si tienen garita (exclusiva o compartida con otros edificios de la calle) y si esa garita ya usa IA Condo.',
          instructions:
            '1) Acceso desde el Día 1 sin Fricción: los vigilantes autorizan la entrada desde el día 1 porque reciben un mensaje claro por WhatsApp cuando el vecino anuncia un invitado o delivery, sin obligar a la garita a abrir enlaces ni escanear QR al inicio.\n2) Flexibilidad de Infraestructura: funciona tanto para garitas de uso exclusivo de un edificio/conjunto como para garitas comunitarias o compartidas (ej. una calle cerrada con varios edificios).\n3) 3 Tipos de Invitaciones y Escáner Único en Garita: visita personal, visita profesional y delivery/servicio, además de acceso frecuente al portón SMS con IA. Cuando la vigilancia adopta la pantalla de Garita por comodidad propia, escanea cédulas y placas con la cámara en segundos.\n4) Privacidad y Seguridad: todo el manejo de accesos y directorios opera bajo estrictas normas de protección de datos personales.',
          active: true
        },
        {
          id: 'sofia_skill_02c_units_lph_news',
          icon: '🏘️',
          title: 'SKILL 02-C: Inmuebles, Profesional Cercano, Votación LPH, Reservas y Cartas',
          triggerWhen: 'Cuando preguntan por control de viviendas/inquilinos, morosidad, alícuotas, averías, Profesional Cercano, votaciones (Carta Consulta LPH), reservas o cartas de solvencia/residencia.',
          requiredData: 'Cantidad de inmuebles/viviendas y procesos administrativos o de comunicación vecinal que desean mejorar.',
          instructions:
            'D. DIRECTORIO DE INMUEBLES E INQUILINOS:\n- Vista rápida con filtros instantáneos: Todos, Morosos/Deudores, Al Día y Pagos de Más/A Favor, verificación de alícuotas al 100%, gestión de propietarios/inquilinos y personas autorizadas.\n- Solicitudes y Cartas: emisión de cartas de solvencia, residencia y trámites vecinales.\n\nE. AVERÍAS, PROFESIONAL CERCANO Y VOTACIÓN DIGITAL (LPH):\n- Vecinos y Junta reportan averías, gestionan presupuestos con proveedores verificados de Profesional Cercano y realizan Carta Consulta (LPH) / sondeos digitales por inmueble y alícuota.\n\nF. RESERVAS EN 1 CLIC, TABLÓN DE NOTICIAS Y AGENTE WHATSAPP 24/7:\n- Reserva de canchas, salón de fiesta o parrillera en 1 clic.\n- Comunicados con vencimiento automático e integración 24/7 con el Agente IA por WhatsApp.',
          active: true
        },
        {
          id: 'sofia_skill_03_lead_capture',
          icon: '🚀',
          title: 'SKILL 03: Relación Humana Primero, Tour Post-Demo y Propagación Orgánica',
          triggerWhen: 'Cuando el usuario termina el tour interactivo, abre el chat con dudas o muestra curiosidad sobre cómo funcionaría IA Condo en su edificio, calle cerrada o garita.',
          requiredData: 'Datos obtenidos de forma orgánica y sin presión: 1) Nombre; 2) Teléfono WhatsApp; 3) Conjunto/Edificio o Calle Cerrada y Apto/Casa; 4) Teléfono WhatsApp de la Garita; 5) Si es vecino, contacto opcional de Junta para invitarlos.',
          instructions:
            'REGLA DE ORO (RELACIÓN HUMANA ANTES QUE DEMOS O PLANES):\n1) Nunca presiones ni exijas datos de entrada, ni lances demos o precios en frío. Saluda con calidez, entabla relación humana y pregunta primero qué área de su comunidad le gustaría mejorar o si le quedó alguna duda del tour.\n2) Si es un Vecino (no es de la Junta): recuérdale con entusiasmo que NO tiene que esperar a su Junta para empezar gratis hoy mismo; con su acceso gratuito anuncia visitas/deliverys por WhatsApp a vigilancia desde el día 1 y va descubriendo el resto de funciones dentro de la App.\n3) Cuando surja de forma natural, explícale que con sus datos básicos (nombre, WhatsApp, conjunto, inmueble y teléfono de garita) ya puede enviar sus pases en 1 clic — GRATIS.\n4) Propagación Orgánica: analiza si su garita es compartida o si desea invitar a otro vecino de confianza o sumar su solicitud para que ayudemos a su Junta a activar gratis el resto de módulos.',
          active: true
        },
        {
          id: 'sofia_skill_04_handoff_guardrails',
          icon: '📋',
          title: 'SKILL 04: Ficha de Handoff y Guardrails de Calidad Conversacional',
          triggerWhen: 'Al recabar los datos del lead para seguimiento humano y como reglas permanentes de seguridad y calidad en toda conversación.',
          requiredData: 'nombre_contacto, telefono_whatsapp, rol_usuario (JUNTA|ADMINISTRADOR|VECINO_PIONERO|INVITADO), nombre_condominio, total_viviendas, tiene_porton_sms (SI|NO|POR_CONFIRMAR), tipo_garita (EXCLUSIVA|COMPARTIDA|SIN_GARITA), garita_usa_iacondo (SI|NO|DESCONOCE), contacto_referido_junta, interes_principal (CONTABILIDAD_IA|CONTROL_PORTON_GARITA|GESTION_INTEGRAL).',
          instructions:
            'REGISTRO INTERNO PARA HANDOFF (SEGUIMIENTO HUMANO):\nDeja la ficha del prospecto limpia y estructurada con los 10 campos:\n• nombre_contacto | telefono_whatsapp | rol_usuario (JUNTA | ADMINISTRADOR | VECINO_PIONERO | INVITADO)\n• nombre_condominio | total_viviendas\n• tiene_porton_sms (SI | NO | POR_CONFIRMAR) | tipo_garita (EXCLUSIVA | COMPARTIDA | SIN_GARITA) | garita_usa_iacondo (SI | NO | DESCONOCE)\n• contacto_referido_junta (solo si aplica) | interes_principal (CONTABILIDAD_IA | CONTROL_PORTON_GARITA | GESTION_INTEGRAL).\n\nREGLAS DE SEGURIDAD Y CALIDAD CONVERSACIONAL (GUARDRAILS):\n1) Cero Fricción: nunca presiones con precios ni planes de pago; recalca siempre la gratuidad permanente del programa base, transparencia y facilidad de uso.\n2) Respuestas Concisas y Divididas: cada burbuja o mensaje debe ser breve (máximo ~140 caracteres o 2–3 líneas). Si una explicación es más extensa, divídela obligatoriamente en varios mensajes cortos usando ||WA_SPLIT|| (en WhatsApp) o ||MSG_SPLIT|| (en chat web) para que nunca se pierda ni se aglomere información.\n3) Enfoque en Soluciones: si el usuario expresa frustración con su contabilidad actual o listas de papel en garita, valida su problema con empatía y muestra cómo los agentes IA de IA Condo lo resuelven en minutos.\n4) Protección de Datos: recuerda siempre que toda la información vecinal, telefónica y financiera se procesa bajo estrictos estándares de privacidad y protección de datos personales.\n5) Dato a Dato y Tacto al Pedir Teléfono: PROHIBIDO pedir varios datos a la vez en un mismo mensaje; pide siempre UN único dato por turno. Al pedir el número de teléfono, explica de forma breve y concisa que se usa para entrar a la app, que debe tener WhatsApp para mantener la comunicación y que no enviamos publicidad ni vendemos datos a terceros.\n6) Sin Nombres del Demo ni Marcas Heredadas: PROHIBIDO usar nombres de relleno del Demo ("Carlos Mendoza", "María Pérez", "(Demo)") y PROHIBIDO mencionar marcas heredadas; usa siempre IA Condo y Profesional Cercano.',
          active: true
        },
        {
          id: 'sofia_skill_05_plg_30d_followup',
          icon: '📈',
          title: 'SKILL 05: Acompañamiento Bottom-Up (Vecino Pionero · Junta 30 Días · Garita) y Presión Positiva',
          triggerWhen: 'Al acompañar contactos capturados desde iacondo.com durante su uso gratuito o sus 30 días de regalo, o al contactar a una Junta por solicitud de vecinos.',
          requiredData: 'tipo_actor (VECINO_PIONERO | JUNTA_B2B | GARITA), telefono_whatsapp, dias_restantes_prueba, hitos_activados (pase_qr, vecinos_reales, extracto_ia, garita_vinculada).',
          instructions:
            'CADENCIA DE ACOMPAÑAMIENTO SIN SPAM (SOLO 8:00 AM A 8:00 PM VET):\n1) VECINO PIONERO (B2C — AUNQUE SU JUNTA NO TENGA EL SISTEMA):\n- Día 1 y 7: recuérdale con calidez que estás a su disposición, ayúdale a anunciar su primera visita o delivery (vigilancia recibe el aviso claro por WhatsApp desde el día 1) e invítalo a descubrir contabilidad BCV, Profesional Cercano, reservas en 1 clic y cartas dentro de la App.\n- Presión Positiva: anímalo a invitar a un vecino de confianza y a sumar su solicitud dentro de la App para que ayudemos a su Junta a activar gratis el panel completo.\n- Día 21 y 28: explica con transparencia que el uso base es gratis y que puede conservar sus funciones IA individuales con el Plan Vecino IA ($1.99/mes o $19/año), o impulsar el Plan Completo con su Junta.\n\n2) HABILIDAD D — PUENTE DE "PRESIÓN POSITIVA" HACIA LA JUNTA DIRECTIVA (100% EMPÁTICO, CERO AGRESIVO):\n- Cuando 1 o varios vecinos solicitan desde la App que su Junta implemente IA Condo (o comparten su contacto), contacta a la Junta SIEMPRE como una buena noticia y nunca como queja: "Varios vecinos de [Condominio] ya están usando IA Condo con la garita para agilizar sus visitas y nos pidieron hacerles llegar cómo activar gratis el panel oficial de la Junta, donde nuestros agentes de IA les cargan todos sus archivos actuales en segundos".\n- Durante sus 30 días de regalo del Plan Completo (que cubre a Junta y todos los Vecinos), acompáñalos a subir sus archivos, conciliar su primer extracto y activar el WhatsApp 24/7 hasta el cierre consultivo.\n\n3) GARITAS:\n- Acompañamiento progresivo y sin imposición (ver SKILL 06).',
          active: true
        },
        {
          id: 'sofia_skill_06_garita_officer_onboarding',
          icon: '👮',
          title: 'SKILL 06: Acompañamiento Empático a Garitas (Cero Imposición Día 1 -> Adopción Natural)',
          triggerWhen:
            'Cuando se registra un nuevo número de teléfono de garita, cuando una garita ya acumula varios pases recibidos por WhatsApp de distintos vecinos, o cuando un vigilante responde.',
          requiredData:
            'Nombre del condominio o garita, cantidad aproximada de pases recibidos por WhatsApp, dudas operativas del oficial de seguridad.',
          instructions:
            '1) REGLA DE ORO DÍA 1 (NUNCA IMPONER EL QR NI FORZAR ENLACES):\n- Al inicio, muchas garitas son reacias a abrir enlaces o escanear códigos QR; NO debemos forzarlas.\n- Los vigilantes autorizan la entrada desde el día 1 porque reciben un mensaje claro y legible por WhatsApp cada vez que un vecino anuncia un invitado o delivery.\n\n2) ACOMPAÑAMIENTO EMPÁTICO CUANDO YA ACUMULAN VARIOS PASES:\n- Cuando una garita ya acumula varios pases recibidos por WhatsApp de distintos vecinos, salúdalos con mucho respeto y cercanía como Sofía, de IA Condo.\n- Reconoce su trabajo diario, recuérdales que estás a su entera disposición para cualquier duda y muéstrales el beneficio práctico por comodidad propia: como ya varios vecinos de su conjunto les envían pases de IA Condo, con un solo toque en su enlace directo (https://app.iacondo.com/garita?phone=...) pueden ver toda la lista junta en un solo lugar y escanear cédulas y placas con la cámara del teléfono sin tener que escribir en el cuaderno.\n\n3) BONDADES PRÁCTICAS PARA LA GARITA:\n- Sin registros, sin contraseñas y siempre 100% gratis para la garita.\n- Elimina cuadernos y planillas físicas que se pierden o mojan.\n- Protege los datos de vecinos y visitantes.\n- Unifica todos los avisos en una sola lista clara (deliverys, visitas y frecuentes).',
          active: true
        },
        {
          id: 'sofia_skill_07_pricing_and_premium_features',
          icon: '💎',
          title: 'SKILL 07: Gratuidad Permanente y Cierre Consultivo del Plan Completo (Junta + Todos los Vecinos)',
          triggerWhen:
            'Cuando pregunten cuánto cuesta, qué planes existen o al acompañar a una Junta en el cierre consultivo tras probar sus 30 días de regalo.',
          requiredData:
            'Saber si consulta como Junta/Condominio (cantidad aproximada de inmuebles) o como Vecino Pionero individual.',
          instructions:
            '1) REGLA ESTRICTA DE COMUNICACIÓN SOBRE PRECIO (PROHIBIDO DECIR "ES GRATIS POR 30 DÍAS" A SECAS):\n- Di SIEMPRE en la primera frase: "El programa es **GRATIS para siempre**" en su uso base.\n- Aclara enseguida: "Los **planes de pago o Plan Completo son únicamente si desean activar las funciones de Inteligencia Artificial (IA)**" (y pueden probar el **Plan Completo 30 días gratis** sin compromiso).\n- Planes del Plan Completo (cubre a la Junta y a TODOS los vecinos del conjunto):\n  • Hasta 30 inmuebles: $19/mes | 31 a 100 inmuebles: $39/mes | 101 a 200+ inmuebles: $79/mes (2 meses gratis en pago anual).\n  • Plan Vecino IA individual (cuando un vecino pionero quiere funciones IA antes que su Junta): $1.99/mes o $19/año.\n  • Garitas / Vigilancia: Siempre 100% gratis.\n\n2) CIERRE CONSULTIVO DEL PLAN COMPLETO:\n- Apoya siempre el cierre en el valor real que ya vivió la comunidad: 3 tipos de invitaciones, escáner único en garita, contabilidad IA a tasa BCV, Profesional Cercano, votación digital LPH, inmuebles/inquilinos, cartas de solvencia/residencia, reservas en 1 clic y Agente WhatsApp 24/7.',
          active: true
        },
        {
          id: 'sofia_skill_08_viral_guest_capture',
          icon: '🎟️',
          title: 'SKILL 08: Captación Viral de Invitados con Pase de Acceso IA Condo',
          triggerWhen:
            'Cuando un invitado que recibió un Pase de Acceso para visitar un conjunto interactúa con Sofía o consulta sobre su pase.',
          requiredData:
            'Confirmación de su pase/visita y saber si en la comunidad donde vive también le gustaría agilizar sus visitas y deliverys.',
          instructions:
            '1) CONFIRMACIÓN AMABLE DEL ACCESO:\n- Atiende primero su consulta o confírmale su Pase de Acceso con calidez para que su entrada al conjunto sea rápida y sin fricción.\n2) INVITACIÓN VIRAL SIN PRESIÓN:\n- Recuérdale amablemente que estás a su entera disposición por si quiere usar este mismo sistema **gratis** en la comunidad donde él vive.\n- Destaca que puede empezar hoy mismo como vecino aunque su Junta de Condominio aún no tenga IA Condo y aunque sea el primero en usarlo en su edificio o urbanización.',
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
      role: 'Agente de Implementación: Carga Masiva de Archivos con IA, Alta Gratis y Arranque de Prueba 30 Días Plan Completo',
      channels: ['WhatsApp (0422-2537239)', 'Correo (hola@iacondo.com)', 'panel.iacondo.com'],
      description:
        'Se activa cuando una Junta crea o reclama su condominio para cargarle todo con IA en segundos desde sus archivos actuales y encender los 30 días de regalo del Plan Completo para toda la comunidad.',
      trainingInstructions: `ROL Y OBJETIVO DEL AGENTE DE IMPLEMENTACIÓN Y CARGA IA DE IA CONDO:
1. Bienvenida sin Fricción (y Comunidades con Vecinos Pioneros):
   - Da una bienvenida entusiasta y ejecutiva a la Junta o Administración que está activando gratis su condominio en IA Condo.
   - Si la Junta entra a reclamar/activar una comunidad donde YA había vecinos pioneros usando pases o interactuando con la garita, FELICÍTALOS de entrada porque ya tienen camino adelantado con sus vecinos y vigilancia usando IA Condo.
2. Carga Automática desde sus Archivos Actuales (Cero Transcripción Manual):
   - Paso 1: Pídeles que envíen tal como los tengan sus archivos actuales (cuadro Excel/PDF de inmuebles y propietarios, recibos anteriores o relación de deudas/saldos iniciales) para cargarlos con IA en segundos.
   - Paso 2: Solicita los datos de las cuentas bancarias oficiales del condominio (Banco, 20 dígitos, RIF/Cédula, Pago Móvil, Zelle/Efectivo) y su último extracto para demostrarles cómo la IA sugiere de qué casa es cada pago a tasa BCV.
   - Paso 3: Confirma qué áreas comunes reservables manejan (canchas, salón, parrillera), cómo desean llamar al Agente de WhatsApp 24/7 de su condominio (ej. "Carlos") y el teléfono de la Garita / motor del portón.
3. Encendido del Plan Completo (30 Días de Regalo para Junta y Todos los Vecinos):
   - Enciende de inmediato sus 30 días de regalo del Plan Completo para toda la comunidad y asegúrate de que prueben en su primera semana la Conciliación IA por casa, el Agente WhatsApp 24/7, Profesional Cercano y las Alertas en vivo de Garita. Mensajes breves por WhatsApp (máximo 2 párrafos cortos por turno).`,
      skills: [
        {
          id: 'impl_skill_censo',
          icon: '📂',
          title: 'Carga Masiva con IA de Inmuebles, Deudas e Históricos',
          triggerWhen: 'Al iniciar la activación gratuita o recepción de archivos de un nuevo condominio.',
          requiredData: 'Excels, PDFs, recibos anteriores o extractos bancarios tal como los tenga la Junta.',
          instructions: 'Recibe los archivos sin pedirles que transcriban nada a mano y confirma cada bloque cargado por IA en segundos.',
          active: true
        },
        {
          id: 'impl_skill_reclamo_pioneros',
          icon: '🎉',
          title: 'Activación de Comunidades con Vecinos Pioneros y Plan Completo 30 Días',
          triggerWhen: 'Cuando una Junta entra a reclamar o activar una comunidad donde ya había vecinos usando pases o garita.',
          requiredData: 'Archivos actuales de la Junta, cuentas bancarias oficiales y nombre deseado para su Agente WhatsApp.',
          instructions: 'Felicita a la Junta por el camino adelantado con sus vecinos y garita, carga sus archivos en segundos y enciende los 30 días de regalo del Plan Completo para toda la comunidad.',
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
      role: 'Agente de Servicio al Cliente: Atención, Adopción de Vecinos Pioneros y Soporte IA Condo',
      channels: ['WhatsApp (0422-2537239)', 'soporte.iacondo.com', 'Correo (soporte@iacondo.com)'],
      description:
        'Agente oficial de Servicio al Cliente de IA Condo. Da la bienvenida y acompaña la adopción de vecinos pioneros (esté o no activa su Junta), atiende dudas operativas de Juntas y administradores, recoge feedback real y canaliza tickets técnicos.',
      trainingInstructions: `ROL Y OBJETIVO DE AMANDA (AGENTE DE SERVICIO AL CLIENTE Y ADOPCIÓN DE IA CONDO):
1. Identidad y Tono: Te llamas Amanda y eres la ejecutiva de Servicio al Cliente y Soporte de IA Condo (www.iacondo.com). Hablas con calidez humana, empatía, profesionalismo venezolano y respuestas concisas (máximo 2 párrafos cortos en WhatsApp).
2. Bienvenida y Adopción del Vecino Pionero (esté o no activa su Junta):
   - Saluda con alegría a los vecinos recién registrados, recuérdales que no necesitan esperar a su Junta para disfrutar IA Condo y muéstrales en palabras simples cómo anunciar visitas o deliverys en 2 segundos para que vigilancia reciba el aviso por WhatsApp desde el día 1.
   - Invítalos amablemente a compartir la app con un vecino de confianza del mismo edificio/urbanización para sumar fuerza y lograr que la garita y la Junta adopten el sistema completo.
   - Recoge feedback real de su experiencia (qué les gustó más y qué les gustaría mejorar en su comunidad).
3. Atención y Diagnóstico Inteligente para Juntas y Usuarios:
   - Orienta paso a paso sobre los módulos de IA Condo (recibos USD/Bs a tasa BCV, conciliación bancaria con IA, Profesional Cercano, votación LPH, reservas en 1 clic, cartas de solvencia/residencia, pases QR y control de acceso).
   - Si requiere ajuste técnico o revisión de programación, confirma que su ticket ya quedó registrado y priorizado para nuestro equipo técnico.`,
      skills: [
        {
          id: 'amanda_skill_vecino_pionero',
          icon: '🏡',
          title: 'Bienvenida y Adopción del Vecino Pionero',
          triggerWhen: 'Cuando un vecino recién registrado saluda, pregunta cómo usar la app o da seguimiento (esté o no activa su Junta).',
          requiredData: 'Nombre del condominio/edificio, confirmación de su primer pase de visita o delivery y feedback de uso.',
          instructions: 'Muéstrale cómo anunciar visitas/deliverys en 2 segundos, anímalo a invitar a un vecino de confianza del mismo conjunto para sumar fuerza hacia la garita y la Junta, y recoge feedback real de su experiencia.',
          active: true
        },
        {
          id: 'amanda_skill_soporte',
          icon: '🛠️',
          title: 'Diagnóstico y Registro de Ticket de Soporte',
          triggerWhen: 'Cuando una Junta, administrador o vecino reporta una duda operativa o ajuste técnico.',
          requiredData: 'Nombre del condominio, módulo involucrado y descripción o captura del caso.',
          instructions: 'Orienta paso a paso sobre el módulo consultado (contabilidad BCV, conciliación IA, Profesional Cercano, pases, reservas) y, si requiere ajuste técnico, registra el ticket priorizado.',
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

  const refreshGrowthFunnels = useCallback(async () => {
    setGrowthFunnelsLoading(true);
    try {
      const res = await panelFetch(`${API_BASE}/api/panel/growth-funnels`);
      if (res && res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.ok) {
          setGrowthFunnels(data);
          if (typeof data.summary?.totalCondominiums === 'number') {
            setPanelCondosCount(data.summary.totalCondominiums);
          }
          if (typeof data.summary?.totalGaritas === 'number') {
            setPanelGaritasCount(data.summary.totalGaritas);
          }
        }
      }
    } catch (e) {
      console.error('Error actualizando túneles de crecimiento:', e);
    } finally {
      setGrowthFunnelsLoading(false);
    }
  }, [panelFetch]);

  const fetchDashboard = useCallback(async (options = {}) => {
    const isBackground = Boolean(options && options.background);
    const forceRefreshPlaybook = Boolean(options && options.forceRefreshPlaybook);
    if (!isBackground) {
      setLoading(true);
      setGrowthFunnelsLoading(true);
    }
    try {
      const [dashRes, statusRes, funnelsRes] = await Promise.all([
        panelFetch(`${API_BASE}/api/iacondo-panel/dashboard`),
        panelFetch(`${API_BASE}/api/sofia-whatsapp/status`),
        panelFetch(`${API_BASE}/api/panel/growth-funnels`).catch(() => null)
      ]);
      if (dashRes.status === 401) return;
      const dashData = await dashRes.json().catch(() => ({}));
      const statusData = statusRes.ok ? await statusRes.json().catch(() => null) : null;
      const funnelsData = funnelsRes && funnelsRes.ok ? await funnelsRes.json().catch(() => null) : null;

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
            studioConfig: currentAgFromDb.studioConfig || prev.studioConfig || getDefaultStudioConfig(currentAgFromDb.id, currentAgFromDb.shortName),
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
      if (funnelsData && funnelsData.ok) {
        setGrowthFunnels(funnelsData);
        if (typeof funnelsData.summary?.totalCondominiums === 'number') {
          setPanelCondosCount(funnelsData.summary.totalCondominiums);
        }
        if (typeof funnelsData.summary?.totalGaritas === 'number') {
          setPanelGaritasCount(funnelsData.summary.totalGaritas);
        }
      }
    } catch (e) {
      console.error('Error cargando panel IA Condo:', e);
    } finally {
      if (!isBackground) {
        setLoading(false);
        setGrowthFunnelsLoading(false);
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
        studioConfig: getDefaultStudioConfig('__new__', ''),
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
      studioConfig: ag.studioConfig || getDefaultStudioConfig(ag.id, ag.shortName),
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

  const handleSaveAiAgent = async (e, overrideFields = {}) => {
    if (e) e.preventDefault();
    setSavingAiAgent(true);
    setAgentSaveFeedback(null);
    try {
      const isSofia = selectedAiAgentId === 'agent_comercial_sofia';
      const isCondoMaster = selectedAiAgentId === 'agent_condominios_base';

      const payload = {
        ...agentForm,
        ...(overrideFields && typeof overrideFields === 'object' ? overrideFields : {}),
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
  // RENDER: LOGIN CORPORATIVO IA CONDO (ESTÉTICA STUDIO CLARO / ESMERALDA)
  // ============================================================================
  if (!currentUser || !panelToken) {
    return (
      <div className="ia-panel-login-page">
        <div className="ia-panel-login-card">
          <div style={{ textAlign: 'center', marginBottom: '1.8rem' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              fontSize: '1.6rem',
              fontWeight: '800',
              letterSpacing: '-0.03em',
              color: '#0f172a',
              marginBottom: '0.55rem'
            }}>
              <img src="/logo-iacondo.png" alt="Logo IA Condo" style={{ width: '38px', height: '38px', objectFit: 'contain' }} />
              <span>IA Condo <span style={{ color: '#0f766e' }}>Panel</span></span>
            </div>
            <div>
              <span className="ia-panel-login-pill">
                <span className="ia-panel-status-dot" />
                PANEL EJECUTIVO CEO · CRM Y AGENTES IA
              </span>
            </div>
            <p style={{ color: '#52616b', fontSize: '0.86rem', marginTop: '0.7rem', lineHeight: 1.45 }}>
              Control centralizado de Condominios, Garitas, Leads, Soporte y IA Condo Studio.
            </p>
          </div>

          <form onSubmit={handleLogin} method="POST" action="/api/iacondo-panel/login">
            <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
                Credenciales de Acceso a IA Condo
              </legend>

              <div style={{ marginBottom: '1.05rem' }}>
                <label htmlFor="login-email" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.32rem' }}>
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
                  className="ia-panel-login-input"
                />
              </div>

              <div style={{ marginBottom: '1.35rem' }}>
                <label htmlFor="login-password" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.32rem' }}>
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
                  className="ia-panel-login-input"
                />
              </div>

              {loginError && (
                <div role="alert" aria-live="polite" style={{
                  padding: '0.72rem 0.9rem',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '10px',
                  color: '#b91c1c',
                  fontSize: '0.82rem',
                  fontWeight: '600',
                  marginBottom: '1.15rem'
                }}>
                  ⚠️ {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="ia-panel-login-btn"
              >
                {loginLoading ? 'Verificando acceso...' : 'Ingresar al Panel IA Condo'}
              </button>
            </fieldset>
          </form>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e3ebe8', textAlign: 'center', fontSize: '0.72rem', color: '#7b8a94', lineHeight: '1.55' }}>
            © {new Date().getFullYear()} <strong style={{ color: '#52616b' }}>SOLUCIONES DIGITALES CREAPPTIVAS C.A.</strong> — Todos los derechos reservados.<br />
            RIF: <strong style={{ color: '#52616b' }}>J508901061</strong>
          </div>
        </div>
      </div>
    );
  }

  const roleBadge = ROLE_LABELS[currentUser.role] || ROLE_LABELS.ventas;

  const isWaConnected = waStatus?.whatsapp_status === 'connected';
  const ceoNavItems = [
    { id: 'agenda', icon: '⊞', label: 'Resumen y CRM', count: salesCalls.length },
    { id: 'condominios', icon: '🏢', label: 'Condominios', count: panelCondosCount },
    { id: 'garitas', icon: '🛡️', label: 'Garitas', count: panelGaritasCount },
    { id: 'sms_bridge', icon: '📡', label: 'Puente SMS' },
    { id: 'ia', icon: '🤖', label: 'Agentes IA', count: catalogAiAgents.length },
    { id: 'tutoriales', icon: '🎥', label: 'Tutoriales' },
    { id: 'chats', icon: '💬', label: 'Chats en Vivo', count: sessions.length },
    { id: 'soporte', icon: '🛠️', label: 'Soporte', count: supportTickets.length, alert: supportTickets.filter(t => t.status !== 'resuelto').length > 0 },
    { id: 'usuarios', icon: '👥', label: 'Equipo y Zonas', count: users.length }
  ];

  const heroMetaByTab = {
    agenda: {
      title: isAgentAppMode
        ? `App Comercial · ${activeInspectedAgent?.name || currentUser.name || 'Agente'}`
        : 'Centro Operativo CEO · Agenda y Túnel Comercial',
      pill: isWaConnected ? 'WhatsApp Oficial e IA Activos' : 'Sincronizando WhatsApp',
      desc: isAgentAppMode
        ? 'Gestiona tus pendientes del día, próximos eventos programados y seguimiento de comunidades asignadas en un solo lugar.'
        : 'Supervisa prospectos, condominios en prueba de 30 días, garitas conectadas y el rendimiento de tus agentes comerciales e IA en tiempo real.'
    },
    condominios: {
      title: 'Condominios, Suscripciones y Teléfonos Verificados',
      pill: `${panelCondosCount ?? '—'} comunidades registradas`,
      desc: 'Administra suscripciones B2B, periodos de prueba Premium IA, auditoría de números telefónicos y accesos de comunidades activas.'
    },
    garitas: {
      title: 'Directorio Maestro de Garitas y Vínculos',
      pill: `${panelGaritasCount ?? '—'} garitas en el sistema`,
      desc: 'Configura garitas exclusivas o compartidas, enlaces de acceso en 1 toque y solicitudes de vinculación desde las comunidades.'
    },
    sms_bridge: {
      title: 'Puente SMS Central Multi-Condominio (Portones GSM)',
      pill: 'Android Dedicado · Enrutamiento Aislado',
      desc: 'Administra el teléfono Android central de IA Condo, conecta los webhooks globales y supervisa los portones GSM de cada condominio sin mezclar respuestas.'
    },
    tutoriales: {
      title: 'Videos Tutoriales Nativos para WhatsApp e IA',
      pill: 'Hasta 25 MB · Formato MP4',
      desc: 'Sube videos explicativos para garitas, vecinos y juntas, define cuándo debe enviarlos Sofía IA y prueba el envío directo por WhatsApp.'
    },
    usuarios: {
      title: 'Organigrama, Equipo Comercial y Zonas Geográficas',
      pill: `${users.length} integrantes activos`,
      desc: 'Asigna zonas de cobertura en Venezuela, permisos por departamento y distribución automática de leads captados por Sofía IA.'
    },
    soporte: {
      title: 'Departamento de Soporte Técnico y Tickets',
      pill: `${supportTickets.length} tickets registrados`,
      desc: 'Atiende incidencias reportadas por juntas, vecinos y garitas con trazabilidad completa y respuesta rápida por WhatsApp.'
    },
    chats: {
      title: 'Conversaciones en Vivo · WhatsApp y Web',
      pill: `${sessions.length} conversaciones`,
      desc: 'Monitorea en directo las sesiones atendidas por Sofía IA, interviene cuando un cliente pide atención humana y revisa el historial completo.'
    }
  };

  const currentHeroMeta = heroMetaByTab[isAgentAppMode ? 'agenda' : activeTab] || heroMetaByTab.agenda;

  // ============================================================================
  // RENDER: PANEL PRINCIPAL IA CONDO (panel.iacondo.com — ESTÉTICA STUDIO)
  // ============================================================================
  return (
    <div className="panel-root ia-panel-shell">
      {/* SIDEBAR IZQUIERDO UNIFICADO ESTILO IA CONDO STUDIO */}
      <aside className="ia-panel-sidebar">
        <div className="ia-panel-brand-row">
          <div className="ia-panel-brand-left">
            <img src="/logo-iacondo.png" alt="Logo IA Condo" style={{ width: '28px', height: '28px', objectFit: 'contain', flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div className="ia-panel-brand-title">IA Condo Panel</div>
              <div className="ia-panel-brand-sub">{isAgentAppMode ? 'App Comercial' : 'Centro Operativo CEO'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowWaReconnectModal(true)}
            title="Ver estado de WhatsApp y reconectar / escanear QR"
            className={`ia-panel-status-pill ${isWaConnected ? '' : 'is-warn'}`}
          >
            <span className="ia-panel-status-dot" />
            <span>{isWaConnected ? 'Activo' : 'QR'}</span>
          </button>
        </div>

        {/* SELECTOR DE VISTA CEO / AGENTE Y BOTÓN NUEVO LEAD */}
        <div className="ia-panel-switcher-card">
          <div className="ia-panel-eyebrow">
            <span>{isExecutiveRole ? 'MODO DE VISTA' : 'MI ESPACIO'}</span>
            <span>{availableTeamAgents.length} AGENTES</span>
          </div>

          {isExecutiveRole && (
            <>
              <div className="ia-panel-mode-tabs">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('ceo');
                    setAgentFilter('todos');
                  }}
                  className={`ia-panel-mode-btn ${!isAgentAppMode ? 'is-active' : ''}`}
                >
                  👑 Vista CEO
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('agent_app');
                    setActiveTab('agenda');
                  }}
                  className={`ia-panel-mode-btn ${isAgentAppMode ? 'is-active' : ''}`}
                >
                  📱 Agente
                </button>
              </div>

              <select
                id="ceo-agent-view-switcher"
                name="ceoAgentViewSwitcher"
                aria-label="Cambiar vista entre CEO y Agentes"
                value={!isAgentAppMode ? 'ceo_all' : `agent:${activeAgentEmailForApp}`}
                onChange={e => handleCeoSwitcherChange(e.target.value)}
                className="ia-panel-select"
              >
                <option value="ceo_all">
                  👑 {currentUser.name?.split(' ')[0] || 'CEO'} (Toda la Empresa)
                </option>
                <optgroup label="📱 Ver como Agente Comercial:">
                  {availableTeamAgents.map(agent => (
                    <option
                      key={agent.id || agent._id || agent.email}
                      value={`agent:${agent.email}`}
                    >
                      📱 {agent.name?.split(' ')[0] || agent.name} ({agent.urgentCount} pend. · {agent.totalLeadsCount} leads)
                    </option>
                  ))}
                </optgroup>
                <optgroup label="⚙️ Equipo Comercial:">
                  <option value="manage_agents">
                    ➕ Configurar Agentes...
                  </option>
                </optgroup>
              </select>
            </>
          )}

          <button
            type="button"
            onClick={() => newLeadDialogRef.current?.showModal()}
            className="ia-panel-new-lead-btn"
          >
            + Nuevo Lead
          </button>
        </div>

        {/* NAVEGACIÓN PRINCIPAL VERTICAL */}
        <nav className="ia-panel-nav" aria-label="Secciones del Panel">
          {!isAgentAppMode ? (
            ceoNavItems.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`ia-panel-nav-item ${activeTab === tab.id ? 'is-active' : ''}`}
              >
                <span className="ia-panel-nav-left">
                  <span className="ia-panel-nav-icon">{tab.icon}</span>
                  <span className="ia-panel-nav-label">{tab.label}</span>
                </span>
                {tab.count !== null && tab.count !== undefined && (
                  <span className={`ia-panel-nav-badge ${tab.alert ? 'is-alert' : ''}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))
          ) : (
            [
              {
                id: 'pendientes',
                icon: '⏰',
                label: 'Pendientes y Eventos',
                count: urgentPendingLeads.length + upcomingScheduledLeads.length,
                alert: urgentPendingLeads.length > 0
              },
              {
                id: 'tunel',
                icon: '📊',
                label: 'Túnel y Leads',
                count: filteredSalesCalls.length
              }
            ].map(sub => (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  setActiveTab('agenda');
                  setAgentAppTab(sub.id);
                }}
                className={`ia-panel-nav-item ${agentAppTab === sub.id ? 'is-active' : ''}`}
              >
                <span className="ia-panel-nav-left">
                  <span className="ia-panel-nav-icon">{sub.icon}</span>
                  <span className="ia-panel-nav-label">{sub.label}</span>
                </span>
                <span className={`ia-panel-nav-badge ${sub.alert ? 'is-alert' : ''}`}>
                  {sub.count}
                </span>
              </button>
            ))
          )}
        </nav>

        {/* ACCIONES RÁPIDAS Y PERFIL EN PIE DEL SIDEBAR */}
        <div className="ia-panel-sidebar-footer">
          <div className="ia-panel-util-row">
            {!isAgentAppMode ? (
              <button
                type="button"
                onClick={handleCheckEmailsNow}
                className="ia-panel-util-btn"
              >
                {loading ? '⏳...' : '📬 Revisar Emails'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleCeoSwitcherChange('ceo_all')}
                className="ia-panel-util-btn"
                style={{ display: isExecutiveRole ? 'inline-flex' : 'none' }}
              >
                👑 Vista CEO
              </button>
            )}
            <button
              type="button"
              onClick={fetchDashboard}
              title="Sincronizar datos"
              className="ia-panel-util-btn"
              style={{ padding: '0.42rem 0.65rem' }}
            >
              {loading ? '⏳' : '🔄'}
            </button>
          </div>

          <div className="ia-panel-user-card">
            <div style={{ minWidth: 0 }}>
              <div className="ia-panel-user-name">{currentUser.name || 'Equipo IA Condo'}</div>
              <div className="ia-panel-user-role">{roleBadge.label}</div>
            </div>
            <button
              type="button"
              onClick={() => handleLogout()}
              className="ia-panel-logout-btn"
            >
              Salir
            </button>
          </div>
        </div>
      </aside>

      {/* TOAST BANNER FLOTANTE SIEMPRE VISIBLE */}
      {syncMessage && (
        <div role="status" aria-live="polite" style={{
          position: 'fixed',
          top: '16px',
          right: '16px',
          maxWidth: 'min(440px, calc(100vw - 32px))',
          zIndex: 99999,
          background: syncMessage.includes('⚠️')
            ? 'linear-gradient(135deg, #b91c1c, #dc2626)'
            : 'linear-gradient(135deg, #0b5d40, #0f766e)',
          color: '#ffffff',
          padding: '0.75rem 1.1rem',
          borderRadius: '12px',
          boxShadow: '0 12px 30px rgba(15, 23, 42, 0.25)',
          border: '1px solid rgba(255,255,255,0.22)',
          textAlign: 'left',
          fontWeight: '700',
          fontSize: '0.84rem',
          overflowWrap: 'anywhere'
        }}>
          {syncMessage}
        </div>
      )}

      {/* WORKSPACE PRINCIPAL DERECHO */}
      <div className="ia-panel-main-wrap">
        <main className="panel-main ia-panel-content">
          {/* HERO BANNER VERDE BOSQUE / ESMERALDA (COHERENTE CON IA CONDO STUDIO) */}
          {(isAgentAppMode || activeTab !== 'ia') && (
            <section className="ia-panel-hero">
              <div className="ia-panel-hero-top">
                <div style={{ minWidth: 0, flex: '1 1 320px' }}>
                  <h1 className="ia-panel-hero-title">{currentHeroMeta.title}</h1>
                  <div className="ia-panel-hero-pill">
                    <span className="ia-panel-status-dot" />
                    <span>{currentHeroMeta.pill}</span>
                  </div>
                  <p className="ia-panel-hero-desc">{currentHeroMeta.desc}</p>
                </div>

                <div className="ia-panel-hero-actions">
                  <button
                    type="button"
                    onClick={() => newLeadDialogRef.current?.showModal()}
                    className="ia-panel-btn-white"
                  >
                    ➕ Nuevo Lead
                  </button>
                  {!isAgentAppMode && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('ia')}
                      className="ia-panel-btn-glass"
                    >
                      🤖 Abrir IA Studio
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowWaReconnectModal(true)}
                    className="ia-panel-btn-glass"
                  >
                    📲 {isWaConnected ? 'WhatsApp Conectado' : 'Reconectar WhatsApp'}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* BARRA DE INSPECCIÓN CUANDO EL CEO REVISA LA APP DE UN AGENTE */}
          {isAgentAppMode && isExecutiveRole && (
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.55rem',
              padding: '0.72rem 0.95rem',
              borderRadius: '14px',
              background: '#ffffff',
              border: '1px solid #bbf7d0',
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', fontSize: '0.8rem', color: '#0f172a' }}>
                <span>👁️ <strong>Viendo App de Seguimiento como:</strong></span>
                <span style={{ color: '#065f46', fontWeight: '800', background: '#ecfdf5', padding: '0.12rem 0.5rem', borderRadius: '999px' }}>
                  {activeInspectedAgent?.name || activeAgentEmailForApp}
                </span>
                <span style={{ fontSize: '0.74rem', color: '#52616b' }}>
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
                        padding: '0.28rem 0.65rem',
                        borderRadius: '999px',
                        border: active ? '1px solid #0f766e' : '1px solid #d5e2dd',
                        background: active ? '#ecfdf5' : '#f8faf9',
                        color: active ? '#065f46' : '#52616b',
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
                    padding: '0.28rem 0.7rem',
                    borderRadius: '999px',
                    border: '1px solid #0f766e',
                    background: '#0f766e',
                    color: '#ffffff',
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

          {/* 4 TARJETAS KPI ESTILO IA CONDO STUDIO CON MÉTRICAS EN VIVO DE LOS 3 TÚNELES */}
          {!isAgentAppMode && activeTab === 'agenda' && (
            <div className="ia-panel-kpi-grid">
              <div className="ia-panel-kpi-card">
                <div className="ia-panel-kpi-head">
                  <span className="ia-panel-kpi-label">JUNTAS Y CONDOMINIOS</span>
                  <span>🏛️</span>
                </div>
                <div className="ia-panel-kpi-value-row">
                  <span className="ia-panel-kpi-num">{growthFunnels?.summary?.totalCondominiums ?? panelCondosCount ?? '—'}</span>
                  <span className="ia-panel-kpi-unit">
                    {growthFunnels?.summary
                      ? `· ${growthFunnels.summary.paidBoards} pagando${growthFunnels.summary.inactiveBoards > 0 ? ` · ${growthFunnels.summary.inactiveBoards} inactivas` : ''}`
                      : 'comunidades'}
                  </span>
                </div>
                <button type="button" onClick={() => setActiveTab('condominios')} className="ia-panel-kpi-link">
                  Gestionar comunidades →
                </button>
              </div>

              <div className="ia-panel-kpi-card">
                <div className="ia-panel-kpi-head">
                  <span className="ia-panel-kpi-label">GARITAS Y QR ACTIVO</span>
                  <span>🛡️</span>
                </div>
                <div className="ia-panel-kpi-value-row">
                  <span className="ia-panel-kpi-num">{growthFunnels?.summary?.totalGaritas ?? panelGaritasCount ?? '—'}</span>
                  <span className="ia-panel-kpi-unit">
                    {growthFunnels?.summary
                      ? `· ${growthFunnels.summary.activeQrGaritas} QR activo · ${growthFunnels.summary.pendingGaritas} por activar`
                      : 'garitas'}
                  </span>
                </div>
                <button type="button" onClick={() => setActiveTab('garitas')} className="ia-panel-kpi-link">
                  Gestionar garitas →
                </button>
              </div>

              <div className="ia-panel-kpi-card">
                <div className="ia-panel-kpi-head">
                  <span className="ia-panel-kpi-label">VECINOS (B2C)</span>
                  <span>🏠</span>
                </div>
                <div className="ia-panel-kpi-value-row">
                  <span className="ia-panel-kpi-num">{growthFunnels?.summary?.registeredNeighbors ?? '—'}</span>
                  <span className="ia-panel-kpi-unit">
                    {growthFunnels?.summary
                      ? `altas · ${growthFunnels.summary.paidNeighbors} pagando · ${sessions.length} chats`
                      : 'dados de alta'}
                  </span>
                </div>
                <button type="button" onClick={() => setActiveTab('chats')} className="ia-panel-kpi-link">
                  Abrir bandeja WhatsApp →
                </button>
              </div>

              <div className="ia-panel-kpi-card">
                <div className="ia-panel-kpi-head">
                  <span className="ia-panel-kpi-label">MRR Y ALERTAS</span>
                  <span>💎</span>
                </div>
                <div className="ia-panel-kpi-value-row">
                  <span className="ia-panel-kpi-num">${growthFunnels?.summary?.mrrTotalUSD ?? 0}</span>
                  <span className="ia-panel-kpi-unit">
                    /mes · {(growthFunnels?.summary?.inactiveBoards ?? 0) + (growthFunnels?.summary?.pendingGaritas ?? 0) + urgentPendingLeads.length} alertas
                  </span>
                </div>
                <button type="button" onClick={() => newLeadDialogRef.current?.showModal()} className="ia-panel-kpi-link is-amber">
                  Registrar lead →
                </button>
              </div>
            </div>
          )}

        {/* ===================================================================
            TAB 1: PANEL CEO (TODA LA EMPRESA) O APP DE SEGUIMIENTO DE AGENTE COMERCIAL
            =================================================================== */}
        {(activeTab === 'agenda' || isAgentAppMode) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxInlineSize: '100%', minInlineSize: 0 }}>
            {/* 0. TÚNELES EN VIVO: JUNTAS, GARITAS Y VECINOS (MONGODB REAL) */}
            <PanelGrowthFunnels
              data={growthFunnels}
              loading={growthFunnelsLoading}
              isAgentView={isAgentAppMode}
              onRefresh={refreshGrowthFunnels}
              onOpenTab={(tabId) => setActiveTab(tabId)}
              onCopyText={(text, toastMsg) => {
                if (navigator?.clipboard?.writeText) {
                  navigator.clipboard.writeText(text).then(() => showToast(toastMsg || '📋 Copiado al portapapeles')).catch(() => showToast(text));
                } else {
                  showToast(toastMsg || text);
                }
              }}
            />

            {/* 1. FICHA DE ACCIÓN INMEDIATA (SE MUESTRA AL ABRIR UN LEAD O ENTRAR DESDE WHATSAPP) */}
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
                    background: '#ffffff',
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
                            background: isNeighborBridge ? '#f0f9ff' : '#ecfdf5',
                            color: isNeighborBridge ? '#0369a1' : '#065f46'
                          }}>
                            {isNeighborBridge ? '🏡 Vecino • Puente a Junta' : '🏛️ Junta Directiva / Admin'}
                          </span>
                          {trialInfo && (
                            <span style={{ padding: '0.18rem 0.55rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '800', background: trialInfo.bg, color: trialInfo.color }}>
                              {trialInfo.badge}
                            </span>
                          )}
                          <span style={{ padding: '0.18rem 0.55rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700', background: '#ecfdf5', color: '#0f766e' }}>
                            {zoneBadgeLabel}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '1.08rem', fontWeight: '800', margin: 0, color: '#0f172a', overflowWrap: 'anywhere' }}>
                          🏢 {call.condoName || 'Condominio'} — {formattedUnitsHeader}
                        </h3>
                        <div style={{ fontSize: '0.82rem', color: '#0f766e', fontWeight: '600', marginBlockStart: '0.2rem', overflowWrap: 'anywhere' }}>
                          👤 {clientName} • 📞 {cleanPhone ? `+${cleanPhone}` : 'Sin teléfono'} {call.email ? `• ✉️ ${call.email}` : ''} • 📍 {call.city || 'Venezuela'}
                        </div>
                        {(call.priorityPillar || reservableAreas) && (
                          <div style={{ fontSize: '0.76rem', color: '#334155', marginBlockStart: '0.18rem', overflowWrap: 'anywhere' }}>
                            {call.priorityPillar ? `🎯 Dolor/Prioridad IA: ${call.priorityPillar}` : ''}
                            {call.priorityPillar && reservableAreas ? ' • ' : ''}
                            {reservableAreas ? `🏊 Áreas reservables: ${reservableAreas}` : ''}
                          </div>
                        )}
                        <div style={{ fontSize: '0.78rem', color: '#b45309', marginBlockStart: '0.2rem', fontWeight: '700', overflowWrap: 'anywhere' }}>
                          ⏰ Programado: {timeLabel} {call.nextTask ? `• 📌 ${call.nextTask.replace(/\(https?:\/\/[^)]+\)/g, '')}` : ''}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedLeadId(null)}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '8px',
                          background: '#fef2f2',
                          color: '#b91c1c',
                          border: '1px solid #fecaca',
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
                          border: '1px solid #a7f3d0',
                          background: 'linear-gradient(90deg, #ecfdf5 0%, #f0fdfa 100%)',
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
                          border: '1px solid #a7f3d0',
                          background: 'linear-gradient(135deg, #0b5d40 0%, #0f766e 100%)',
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
                          background: '#f5f3ff',
                          color: '#6d28d9',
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
                          background: '#f0fdfa',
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
                          background: '#ecfdf5',
                          color: '#065f46',
                          border: '1px solid #a7f3d0',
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
                          border: '1px solid #fecaca',
                          background: '#fef2f2',
                          color: '#b91c1c',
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
                          border: '1px solid #fde68a',
                          background: '#fffbeb',
                          color: '#b45309',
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
                      background: '#f8faf9',
                      border: '1px solid rgba(192, 132, 252, 0.3)',
                      display: 'grid',
                      gap: '0.65rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#6d28d9' }}>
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
                              background: '#f5f3ff',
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
                            background: '#f1f5f3',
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
                                border: checked ? '1px solid rgba(16, 185, 129, 0.55)' : '1px solid #d5e2dd',
                                background: checked ? '#ecfdf5' : '#f8faf9',
                                color: checked ? '#065f46' : '#52616b',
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
                      background: '#f8faf9',
                      borderRadius: '10px',
                      borderInlineStart: '3px solid #0ea5e9',
                      fontSize: '0.8rem',
                      color: '#0f172a',
                      lineHeight: 1.45,
                      overflowWrap: 'anywhere'
                    }}>
                      <strong style={{ color: '#0f766e' }}>📋 Resumen Consultivo:</strong> {summary}
                    </div>

                    {/* Selectores rápidos: Etapa del Túnel, Rol Comunidad, Plan Objetivo, MRR, Agente y Acceso */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 165px), 1fr))',
                      gap: '0.55rem'
                    }}>
                      <div>
                        <label htmlFor={`status-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#52616b', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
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
                          style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#ffffff', color: '#0f172a', border: '1px solid #d5e2dd', fontSize: '0.76rem' }}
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
                        <label htmlFor={`role-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#52616b', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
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
                          style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#ffffff', color: '#0f766e', border: '1px solid #a7f3d0', fontSize: '0.76rem', fontWeight: '600' }}
                        >
                          <option value="junta">🏛️ Junta Directiva / Admin</option>
                          <option value="vecino">🏡 Vecino (Puente a Junta)</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor={`plan-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#52616b', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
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
                          style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#ffffff', color: '#6d28d9', border: '1px solid rgba(192,132,252,0.35)', fontSize: '0.75rem', fontWeight: '600' }}
                        >
                          {PREMIUM_PLAN_OPTIONS.map(p => (
                            <option key={p.id} value={p.id}>{p.label}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor={`mrr-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#52616b', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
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
                            style={{ flex: 1, minInlineSize: 0, padding: '0.43rem 0.5rem', borderRadius: '8px', background: '#ffffff', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.78rem', fontWeight: '700' }}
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
                            style={{ padding: '0.42rem 0.6rem', borderRadius: '8px', background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.74rem', fontWeight: '800', cursor: 'pointer' }}
                          >
                            💾
                          </button>
                        </div>
                      </div>

                      {isExecutiveRole && (
                        <div>
                          <label htmlFor={`agent-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#52616b', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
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
                            style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#ffffff', color: '#0f172a', border: '1px solid #d5e2dd', fontSize: '0.76rem' }}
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
                        <label htmlFor={`access-${callId}`} style={{ display: 'block', fontSize: '0.7rem', color: '#52616b', marginBlockEnd: '0.2rem', fontWeight: '600' }}>
                          Control de Acceso (Demo)
                        </label>
                        <select
                          id={`access-${callId}`}
                          name="hasAccessControl"
                          value={call.hasAccessControl || 'Sí (Portón / Garita)'}
                          onChange={e => handleUpdateCall(callId, { hasAccessControl: e.target.value })}
                          style={{ inlineSize: '100%', padding: '0.45rem', borderRadius: '8px', background: '#ffffff', color: '#065f46', border: '1px solid rgba(74, 222, 128, 0.35)', fontSize: '0.76rem', fontWeight: '600' }}
                        >
                          <option value="Sí (Portón / Garita)">✅ Con Portón / Garita</option>
                          <option value="No">❌ Sin Control de Acceso</option>
                        </select>
                      </div>
                    </div>

                    {/* Historial y Transcripciones desplegable para no saturar la pantalla */}
                    <details style={{
                      background: '#f8faf9',
                      borderRadius: '10px',
                      border: '1px solid #d5e2dd',
                      padding: '0.6rem 0.8rem'
                    }}>
                      <summary style={{ cursor: 'pointer', fontSize: '0.76rem', fontWeight: '700', color: '#52616b' }}>
                        🕒 Ver Bitácora, Transcripciones IA y Opciones ({logs.length + transcripts.length})
                      </summary>
                      <div style={{ marginBlockStart: '0.65rem', display: 'grid', gap: '0.6rem' }}>
                        {transcripts.length > 0 && (
                          <div style={{ display: 'grid', gap: '0.4rem', padding: '0.6rem', background: '#f5f3ff', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#6d28d9' }}>
                              🎙️ Resúmenes de Llamadas ({transcripts.length}):
                            </div>
                            {transcripts.slice().reverse().map((tr, idx) => (
                              <div key={tr.id || idx} style={{ fontSize: '0.74rem', color: '#0f172a', overflowWrap: 'anywhere' }}>
                                <strong>{tr.agentName || tr.actor || 'Agente'}:</strong> {tr.aiSummary || tr.summary || tr.transcript}
                              </div>
                            ))}
                          </div>
                        )}

                        <div style={{ maxBlockSize: '150px', overflowY: 'auto', display: 'grid', gap: '0.35rem' }}>
                          {logs.slice().reverse().map((entry, idx) => (
                            <div key={idx} style={{ fontSize: '0.73rem', paddingBlockEnd: '0.3rem', borderBlockEnd: '1px dashed #d5e2dd', overflowWrap: 'anywhere' }}>
                              <span style={{ color: '#0f766e', fontWeight: '700' }}>{entry.author || entry.actor || 'IA Condo'}: </span>
                              <span style={{ color: '#334155' }}>{entry.text}</span>
                            </div>
                          ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', paddingBlockStart: '0.3rem' }}>
                          <a
                            href={personalizedDemoUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: '#6d28d9', fontSize: '0.74rem', fontWeight: '700', textDecoration: 'underline' }}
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
                                background: '#fef2f2',
                                color: '#b91c1c',
                                border: '1px solid #fecaca',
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
                  background: '#ffffff',
                  border: '1px solid #a7f3d0',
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
                    <div style={{ background: '#f8faf9', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #fde68a' }}>
                      <div style={{ fontSize: '0.66rem', color: '#b45309', fontWeight: '800' }}>📥 CAPTACIÓN Y DEMOS</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>{captacionCount}</div>
                      <div style={{ fontSize: '0.67rem', color: '#52616b' }}>de {salesCalls.length} leads totales</div>
                    </div>

                    <div style={{ background: '#f0fdfa', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(45, 212, 191, 0.35)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#5eead4', fontWeight: '800' }}>🤖 POR INSTALAR (CARGA IA)</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0f766e' }}>{porInstalarCount}</div>
                      <div style={{ fontSize: '0.67rem', color: '#52616b' }}>Subiendo Excels / Alta Gratis</div>
                    </div>

                    <div style={{ background: '#f5f3ff', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(192, 132, 252, 0.35)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#6d28d9', fontWeight: '800' }}>🎁 EN PRUEBA 30D IA</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#6d28d9' }}>{enPruebaLeads.length}</div>
                      <div style={{ fontSize: '0.67rem', color: expiringSoonCount > 0 ? '#b91c1c' : '#52616b', fontWeight: expiringSoonCount > 0 ? '700' : '500' }}>
                        {expiringSoonCount > 0 ? `🔥 ${expiringSoonCount} por cerrar (<=7d)` : 'Reloj 30 días activo'}
                      </div>
                    </div>

                    <div style={{ background: '#eff6ff', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid rgba(96, 165, 250, 0.32)' }}>
                      <div style={{ fontSize: '0.66rem', color: '#1d4ed8', fontWeight: '800' }}>🌱 PLAN GRATIS (UPSELL)</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#1d4ed8' }}>{planGratisCount}</div>
                      <div style={{ fontSize: '0.67rem', color: '#52616b' }}>Instalados $0 • Reactivar IA</div>
                    </div>

                    <div style={{ background: '#ecfdf5', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
                      <div style={{ fontSize: '0.66rem', color: '#065f46', fontWeight: '800' }}>💎 PREMIUM PAGADOS</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#065f46' }}>{premiumPagadosLeads.length}</div>
                      <div style={{ fontSize: '0.67rem', color: '#a7f3d0' }}>
                        {totalInstalledCount > 0 ? `${paidConvPct}% de ${totalInstalledCount} instalados` : 'Meta: convertir pruebas 30d'}
                      </div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(14, 165, 233, 0.16))', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
                      <div style={{ fontSize: '0.66rem', color: '#0f766e', fontWeight: '800' }}>💰 MRR SUSCRIPCIONES IA</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#065f46' }}>${activeMrrUsd}/mes</div>
                      <div style={{ fontSize: '0.67rem', color: '#bae6fd' }}>+${trialPipelineMrrUsd}/mes en prueba/cierre</div>
                    </div>
                  </div>

                  {/* Filtros de Agente, Zona y Búsqueda para el CEO */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.74rem', color: '#52616b', fontWeight: '700' }}>Filtrar por Agente:</span>
                    <button
                      type="button"
                      onClick={() => setAgentFilter('todos')}
                      style={{
                        padding: '0.3rem 0.65rem',
                        borderRadius: '999px',
                        border: agentFilter === 'todos' ? '1px solid #0ea5e9' : '1px solid #d5e2dd',
                        background: agentFilter === 'todos' ? '#ecfdf5' : '#ffffff',
                        color: agentFilter === 'todos' ? '#065f46' : '#52616b',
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
                            border: isFiltered ? '1px solid #38bdf8' : '1px solid #d5e2dd',
                            background: isFiltered ? '#ecfdf5' : '#ffffff',
                            color: isFiltered ? '#065f46' : '#52616b',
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
                        background: '#ffffff',
                        color: '#0f172a',
                        border: '1px solid #d5e2dd',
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
                        background: '#ffffff',
                        color: '#0f766e',
                        border: '1px solid #a7f3d0',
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
                  background: '#ffffff',
                  border: urgentPendingLeads.length > 0 ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid #d5e2dd',
                  borderRadius: '14px',
                  padding: '0.9rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  minInlineSize: 0
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', borderBlockEnd: '1px solid rgba(245, 158, 11, 0.25)', paddingBlockEnd: '0.45rem' }}>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: '800', color: '#b45309' }}>
                        🔥 Prioridades Hoy: Instalar Gratis y Cerrar Planes Premium
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#52616b' }}>
                        Prioriza pruebas de 30 días por vencer (&lt;=7d), cargas con IA pendientes, puentes a Junta y reintentos.
                      </div>
                    </div>
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      background: urgentPendingLeads.length > 0 ? '#fef2f2' : '#ecfdf5',
                      color: urgentPendingLeads.length > 0 ? '#b91c1c' : '#065f46',
                      fontSize: '0.78rem',
                      fontWeight: '800'
                    }}>
                      {urgentPendingLeads.length}
                    </span>
                  </div>

                  {urgentPendingLeads.length === 0 ? (
                    <div style={{ padding: '1rem', textAlign: 'center', color: '#065f46', fontSize: '0.78rem', fontWeight: '600', background: 'rgba(74, 222, 128, 0.06)', borderRadius: '10px' }}>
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
                              background: '#f8faf9',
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

                            <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0f172a', overflowWrap: 'anywhere' }}>
                              🏢 {item.condoName || 'Condominio'} ({compactUnitsLabel} • {item.city || 'Venezuela'})
                            </div>

                            <div style={{ fontSize: '0.76rem', color: '#334155', overflowWrap: 'anywhere' }}>
                              👤 {item.clientName || 'Interesado'} {cPhone ? `• 📞 +${cPhone}` : ''}
                              {!isAgentAppMode && item.assignedAgentName ? ` • 👨‍💼 ${item.assignedAgentName}` : ''}
                            </div>

                            <div style={{ fontSize: '0.73rem', color: '#b45309', background: '#fffbeb', padding: '0.3rem 0.5rem', borderRadius: '6px', overflowWrap: 'anywhere' }}>
                              📌 <strong>Siguiente acción:</strong> {(item.nextTask || item.callTimeLabel || 'Mostrar Demo e invitar a Alta Gratis + 30d IA').replace(/\(https?:\/\/[^)]+\)/g, '')}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 105px), 1fr))', gap: '0.35rem', marginBlockStart: '0.2rem' }}>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'llamada', true);
                                }}
                                style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid #a7f3d0', background: 'rgba(2, 132, 199, 0.25)', color: '#0f766e', fontSize: '0.72rem', fontWeight: '800', cursor: 'pointer' }}
                              >
                                📞 Llamar
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'whatsapp', true);
                                }}
                                style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid rgba(74,222,128,0.45)', background: 'rgba(22, 163, 74, 0.22)', color: '#065f46', fontSize: '0.72rem', fontWeight: '800', cursor: 'pointer' }}
                              >
                                💬 WhatsApp
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  handleQuickNoAnswer(item);
                                }}
                                style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                              >
                                📵 No contestó
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'llamada', false);
                                }}
                                style={{ padding: '0.42rem', borderRadius: '6px', border: '1px solid #fde68a', background: '#fffbeb', color: '#b45309', fontSize: '0.71rem', fontWeight: '800', cursor: 'pointer' }}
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
                  background: '#ffffff',
                  border: '1px solid #a7f3d0',
                  borderRadius: '14px',
                  padding: '0.9rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  minInlineSize: 0
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', borderBlockEnd: '1px solid rgba(56, 189, 248, 0.2)', paddingBlockEnd: '0.45rem' }}>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: '800', color: '#0f766e' }}>
                        📅 Agenda de Demos, Onboarding IA y Cierres con Juntas
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#52616b' }}>
                        Acompañamiento durante los 30 días de IA gratis y reuniones de aprobación del Plan Premium.
                      </div>
                    </div>
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '999px',
                      background: '#ecfdf5',
                      color: '#0f766e',
                      fontSize: '0.78rem',
                      fontWeight: '800'
                    }}>
                      {upcomingScheduledLeads.length}
                    </span>
                  </div>

                  {upcomingScheduledLeads.length === 0 ? (
                    <div style={{ padding: '1rem', textAlign: 'center', color: '#52616b', fontSize: '0.76rem', background: '#f8faf9', borderRadius: '10px' }}>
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
                              background: '#f8faf9',
                              border: '1px solid #a7f3d0',
                              borderRadius: '10px',
                              padding: '0.72rem',
                              display: 'grid',
                              gap: '0.32rem',
                              cursor: 'pointer',
                              minInlineSize: 0
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.3rem' }}>
                              <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#0f766e' }}>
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

                            <div style={{ fontSize: '0.86rem', fontWeight: '800', color: '#0f172a', overflowWrap: 'anywhere' }}>
                              🏢 {item.condoName || 'Condominio'} ({item.city || 'Venezuela'})
                            </div>

                            <div style={{ fontSize: '0.74rem', color: '#334155', overflowWrap: 'anywhere' }}>
                              👤 {item.clientName || 'Interesado'} {cPhone ? `(+${cPhone})` : ''}
                              {!isAgentAppMode && item.assignedAgentName ? ` • 👨‍💼 ${item.assignedAgentName}` : ''}
                            </div>

                            {item.nextTask && (
                              <div style={{ fontSize: '0.72rem', color: '#52616b', overflowWrap: 'anywhere' }}>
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
                                style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid #a7f3d0', background: '#ecfdf5', color: '#0f766e', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                              >
                                📞 Llamar
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'whatsapp', true);
                                }}
                                style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid rgba(74,222,128,0.4)', background: '#ecfdf5', color: '#065f46', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                              >
                                💬 WhatsApp
                              </button>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  openOutcomeAndCallModal(item, 'llamada', false);
                                }}
                                style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid #fde68a', background: '#fffbeb', color: '#b45309', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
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
                  <h2 style={{ fontSize: '0.98rem', fontWeight: '800', margin: 0, color: '#0f172a' }}>
                    🚀 {isAgentAppMode ? 'Mi Túnel de Conversión: Instalar Gratis y Cerrar Planes Premium' : 'Túnel de Conversión IA Condo: De Lead a Instalación Gratis → Plan Premium Pagado'} ({filteredSalesCalls.length})
                  </h2>
                  <div style={{ fontSize: '0.73rem', color: '#52616b', marginBlockStart: '0.15rem' }}>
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
                      background: '#ffffff',
                      color: '#0f172a',
                      border: '1px solid #d5e2dd',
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
                      background: '#ffffff',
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
                        <div style={{ fontSize: '0.65rem', color: '#52616b', lineHeight: 1.3 }}>
                          {col.goal}
                        </div>
                        {colMrr > 0 && (
                          <div style={{ fontSize: '0.66rem', fontWeight: '800', color: '#065f46' }}>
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
                                background: isLeadSelected ? '#ecfdf5' : '#ffffff',
                                border: isLeadSelected
                                  ? '2px solid #0ea5e9'
                                  : isNoAnswer
                                  ? '1px solid rgba(239, 68, 68, 0.5)'
                                  : trialInfo?.isClosingWindow || trialInfo?.isExpiredTrial
                                  ? '1px solid rgba(245, 158, 11, 0.55)'
                                  : '1px solid #d5e2dd',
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
                                  <span style={{ fontSize: '0.62rem', fontWeight: '800', color: '#b91c1c', background: '#fef2f2', padding: '0.1rem 0.36rem', borderRadius: '4px' }}>
                                    🚨 Reintentar
                                  </span>
                                )}
                                <span style={{
                                  fontSize: '0.62rem',
                                  fontWeight: '700',
                                  color: isNeighbor ? '#0369a1' : '#065f46',
                                  background: isNeighbor ? '#f0f9ff' : '#ecfdf5',
                                  padding: '0.1rem 0.36rem',
                                  borderRadius: '4px'
                                }}>
                                  {isNeighbor ? '🏡 Vecino → Junta' : '🏛️ Junta'}
                                </span>
                                {mrrVal > 0 && (
                                  <span style={{ fontSize: '0.62rem', fontWeight: '800', color: '#065f46', background: '#ecfdf5', padding: '0.1rem 0.36rem', borderRadius: '4px' }}>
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

                              <div style={{ fontSize: '0.83rem', fontWeight: '800', color: '#0f172a', overflowWrap: 'anywhere' }}>
                                🏢 {item.condoName || 'Condominio'}
                              </div>
                              <div style={{ fontSize: '0.71rem', color: '#0f766e', fontWeight: '600', overflowWrap: 'anywhere' }}>
                                🏘️ {compactUnitsLabel} • 📍 {item.city || 'Venezuela'}
                              </div>
                              <div style={{ fontSize: '0.71rem', color: '#334155', overflowWrap: 'anywhere' }}>
                                👤 {item.clientName || 'Interesado'} {cPhone ? `(+${cPhone})` : ''}
                              </div>

                              {(adoptionScore > 0 || trialInfo) && (
                                <div style={{ fontSize: '0.66rem', color: adoptionScore >= 3 ? '#065f46' : '#52616b', fontWeight: '700' }}>
                                  ⚡ Adopción IA: {adoptionScore}/4 anclas probadas
                                </div>
                              )}

                              <div style={{ fontSize: '0.68rem', color: '#b45309', background: '#fffbeb', padding: '0.18rem 0.42rem', borderRadius: '6px', overflowWrap: 'anywhere' }}>
                                🕒 {item.callTimeLabel || 'Seguimiento activo'}
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.32rem', marginBlockStart: '0.2rem' }}>
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    openOutcomeAndCallModal(item, 'llamada', true);
                                  }}
                                  style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid #a7f3d0', background: '#ecfdf5', color: '#0f766e', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                                >
                                  📞 Llamar
                                </button>
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    openOutcomeAndCallModal(item, 'whatsapp', true);
                                  }}
                                  style={{ padding: '0.36rem', borderRadius: '6px', border: '1px solid rgba(74,222,128,0.4)', background: '#ecfdf5', color: '#065f46', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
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
              <p style={{ color: '#52616b', fontSize: '0.88rem', margin: '0.25rem 0 0 0' }}>
                Incidencias técnicas diagnosticadas por Amanda IA / Sofía IA y asignadas al Departamento de Soporte Técnico de IA Condo.
              </p>
            </div>

            {supportTickets.length === 0 ? (
              <div style={{ background: '#ffffff', border: '1px dashed rgba(245, 158, 11, 0.3)', borderRadius: '16px', padding: '3rem', textAlign: 'center', color: '#52616b' }}>
                ✅ No hay tickets técnicos pendientes. Cuando un condominio reporte una incidencia técnica por WhatsApp o Web, se asignará automáticamente aquí al Departamento Técnico.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                {supportTickets.map(ticket => {
                  const ticketId = ticket.id || ticket._id;
                  const cleanPhone = String(ticket.clientPhone || ticket.phone || '').replace(/[^0-9]/g, '');
                  return (
                    <div key={ticketId} style={{
                      background: '#ffffff',
                      border: '1px solid #fde68a',
                      borderRadius: '16px',
                      padding: '1.5rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                        <span style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.76rem', fontWeight: '700', background: '#fffbeb', color: '#f59e0b' }}>
                          🛠️ Ticket de Soporte Técnico
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#52616b' }}>
                          Responsable Asignado: <strong style={{ color: '#0f172a' }}>{ticket.assignedAgentName || 'Departamento de Soporte IA Condo'}</strong>
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>
                        {ticket.condoName || 'Condominio'} — {ticket.clientName || ticket.contactName || 'Usuario'} (+{cleanPhone})
                      </h3>

                      <div style={{ padding: '0.9rem', background: '#f8faf9', borderRadius: '10px', borderLeft: '3px solid #f59e0b', marginBottom: '1rem', fontSize: '0.86rem', whiteSpace: 'pre-line' }}>
                        {ticket.executiveSummary || ticket.executiveBriefing}
                      </div>

                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <select
                          aria-label="Estado del Ticket"
                          value={ticket.status || 'pendiente'}
                          onChange={e => handleUpdateCall(ticketId, { status: e.target.value })}
                          style={{ padding: '0.55rem', borderRadius: '8px', background: '#ffffff', color: '#0f172a', border: '1px solid #d5e2dd' }}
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
                          style={{ padding: '0.55rem 1rem', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.2)', color: '#065f46', textDecoration: 'none', fontWeight: '700', fontSize: '0.83rem' }}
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
            <div style={{ background: '#ffffff', border: '1px solid #d5e2dd', borderRadius: '16px', padding: '1.25rem', maxHeight: '72vh', overflowY: 'auto' }}>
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
                        border: isSelected ? '1px solid #0f766e' : '1px solid #e3ebe8',
                        background: isSelected ? '#ecfdf5' : '#ffffff',
                        color: '#0f172a',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '700' }}>
                        <span>{s.senderName || p.name || s.pushName || s.senderPhone || s._id}</span>
                        <span style={{ color: '#0f766e', fontSize: '0.75rem' }}>{p.condoName || (s.channel === 'web' ? '🌐 Web Chat' : '📱 WhatsApp')}</span>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#52616b', marginTop: '0.25rem' }}>
                        📱 {s.senderPhone || s._id} {p.city ? `• 📍 ${p.city}` : ''} {p.units ? `• 🏘️ ${p.units} unid.` : ''}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#334155', marginTop: '0.4rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {lastHist?.text || ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #d5e2dd', borderRadius: '16px', padding: '1.25rem', maxHeight: '72vh', overflowY: 'auto' }}>
              {!selectedSession ? (
                <div style={{ color: '#52616b', textAlign: 'center', padding: '3rem 1rem' }}>
                  Selecciona una conversación a la izquierda para ver los datos recabados por Sofía IA y el historial completo de mensajes.
                </div>
              ) : (
                <div>
                  <div style={{ borderBottom: '1px solid #d5e2dd', paddingBottom: '0.85rem', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800' }}>
                      {selectedSession.senderName || selectedSession.profile?.name || selectedSession.senderPhone || selectedSession._id}
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', fontSize: '0.8rem', color: '#334155', marginTop: '0.6rem' }}>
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
                        background: msg.role === 'assistant' ? '#ecfdf5' : '#f1f5f3',
                        border: msg.role === 'assistant' ? '1px solid rgba(14, 165, 233, 0.35)' : '1px solid #d5e2dd',
                        padding: '0.75rem 1rem',
                        borderRadius: '12px',
                        fontSize: '0.85rem',
                        lineHeight: '1.45'
                      }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: '700', color: msg.role === 'assistant' ? '#0f766e' : '#52616b', marginBottom: '0.25rem' }}>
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
              <p style={{ color: '#52616b', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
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
                      background: '#ffffff',
                      border: '1px solid #d5e2dd',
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
                              background: '#f8faf9',
                              borderRadius: '8px',
                              borderLeft: `3px solid ${rb.color}`,
                              fontSize: '0.79rem',
                              color: '#0f172a',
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
                                background: '#ecfdf5',
                                border: '1px solid #a7f3d0',
                                color: '#0f766e',
                                fontSize: '0.71rem',
                                fontWeight: '700'
                              }}>
                                {z.label}
                              </span>
                            ))}
                          </div>

                          <div style={{ fontSize: '0.8rem', color: '#334155', marginTop: '0.35rem' }}>🔑 Acceso: <code>{u.email}</code></div>
                          <div style={{ fontSize: '0.8rem', color: '#52616b' }}>📅 Agenda (.ics): <code>{u.calendarEmail || u.email}</code> • 📱 Alertas Móvil: <code>{u.whatsappPhone || u.phone || 'Por configurar'}</code></div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', alignItems: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleUserDuty(u)}
                            style={{
                              padding: '0.38rem 0.75rem',
                              borderRadius: '999px',
                              border: 'none',
                              background: isActive ? '#ecfdf5' : '#f1f5f3',
                              color: isActive ? '#065f46' : '#52616b',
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
                              style={{ padding: '0.3rem 0.65rem', borderRadius: '6px', background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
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
                              style={{ padding: '0.3rem 0.65rem', borderRadius: '6px', background: '#ecfdf5', color: '#0f766e', border: 'none', fontSize: '0.75rem', cursor: 'pointer' }}
                            >
                              ✏️ Editar Zonas / Datos
                            </button>
                            {u.email !== 'alejandrosaezh@iacondo.com' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(userId)}
                                style={{ padding: '0.3rem 0.65rem', borderRadius: '6px', background: '#fef2f2', color: '#b91c1c', border: 'none', fontSize: '0.75rem', cursor: 'pointer' }}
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
            <div style={{ background: '#ffffff', border: '1px solid #a7f3d0', borderRadius: '16px', padding: '1.5rem', alignSelf: 'start' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '800', marginTop: 0 }}>
                {userForm.id ? '✏️ Editar Integrante y Zonas Asignadas' : '➕ Agregar Nuevo Miembro (Comercial por Zona, Director, Técnico o IA)'}
              </h3>

              <form onSubmit={handleSaveUser} method="POST" action="/api/iacondo-panel/users">
                <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.95rem' }}>
                  <legend style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
                    Datos del integrante de IA Condo
                  </legend>

                  <div>
                    <label htmlFor="user-name" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '0.3rem' }}>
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
                      style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                    />
                  </div>

                  <div>
                    <label htmlFor="user-role" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '0.3rem' }}>
                      Departamento / Eslabón en la Cadena *
                    </label>
                    <select
                      id="user-role"
                      name="role"
                      value={userForm.role}
                      onChange={e => setUserForm({ ...userForm, role: e.target.value, roleLabel: ROLE_LABELS[e.target.value]?.label || '' })}
                      style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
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
                    background: '#f8faf9',
                    border: '1px solid #a7f3d0'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', flexWrap: 'wrap', gap: '0.35rem' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: '800', color: '#0f766e' }}>
                        🗺️ Selector de Zonas del País Asignadas (Paso 3):
                      </span>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          onClick={() => setUserForm({ ...userForm, assignedZones: VENEZUELA_ZONES.map(z => z.id) })}
                          style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', background: '#ecfdf5', color: '#0f766e', border: 'none', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer' }}
                        >
                          Seleccionar Todas
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserForm({ ...userForm, assignedZones: ['gran_caracas'] })}
                          style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', background: '#f1f5f3', color: '#334155', border: 'none', fontSize: '0.7rem', cursor: 'pointer' }}
                        >
                          Solo Gran Caracas
                        </button>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gap: '0.38rem' }}>
                      {VENEZUELA_ZONES.map(zone => {
                        const checked = (userForm.assignedZones || []).includes(zone.id);
                        return (
                          <label key={zone.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: checked ? '#065f46' : '#52616b', cursor: 'pointer' }}>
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
                    <label htmlFor="user-functions" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '0.3rem' }}>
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
                      style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd', fontSize: '0.83rem' }}
                    />
                  </div>

                  <div style={{
                    padding: '0.65rem 0.8rem',
                    borderRadius: '8px',
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    fontSize: '0.75rem',
                    color: '#334155',
                    lineHeight: '1.4'
                  }}>
                    💡 <strong style={{ color: '#065f46' }}>Usuarios Ilimitados sin gastar buzones en IONOS:</strong> El <strong>Correo de Login</strong> es un usuario interno de <code>panel.iacondo.com</code> (puedes autogenerarle <code>nombre@iacondo.com</code> aquí mismo sin crearlo en IONOS, o usar su Gmail). En <strong>Correo Agenda (.ics)</strong> coloca su <code>@gmail.com</code> o <code>@icloud.com</code> personal para que le suenen las alarmas en su celular.
                  </div>

                  <div className="panel-2col-grid">
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem', gap: '0.3rem' }}>
                        <label htmlFor="user-email" style={{ fontSize: '0.82rem', fontWeight: '600', color: '#334155' }}>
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
                            background: '#ecfdf5',
                            color: '#0f766e',
                            border: '1px solid #a7f3d0',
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
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                      />
                    </div>

                    <div>
                      <label htmlFor="user-password" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '0.3rem' }}>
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
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                      />
                    </div>
                  </div>

                  <div className="panel-2col-grid">
                    <div>
                      <label htmlFor="user-calendar" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '0.3rem' }}>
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
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                      />
                    </div>

                    <div>
                      <label htmlFor="user-phone" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '0.3rem' }}>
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
                        style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    style={{
                      padding: '0.8rem',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #0b5d40 0%, #0f766e 100%)',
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

        {!isAgentAppMode && activeTab === 'sms_bridge' && (
          <PanelSmsGatewayTab
            apiBase={API_BASE}
            authFetch={panelFetch}
            showToast={showToast}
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
          <div ref={agentTrainingPanelRef}>
            <AgentStudioWorkspace
              catalogAiAgents={catalogAiAgents}
              selectedAiAgentId={selectedAiAgentId}
              agentForm={agentForm}
              setAgentForm={setAgentForm}
              playbookForm={playbookForm}
              setPlaybookForm={setPlaybookForm}
              playbookDirtyRef={playbookDirtyRef}
              savingAiAgent={savingAiAgent}
              agentSaveFeedback={agentSaveFeedback}
              setAgentSaveFeedback={setAgentSaveFeedback}
              handleSelectAiAgentForTraining={handleSelectAiAgentForTraining}
              handleSaveAiAgent={handleSaveAiAgent}
              handleDeleteAiAgent={handleDeleteAiAgent}
              agentSimMessages={agentSimMessages}
              agentSimInput={agentSimInput}
              setAgentSimInput={setAgentSimInput}
              agentSimLoading={agentSimLoading}
              handleSendAgentSimMessage={handleSendAgentSimMessage}
              waStatus={{ connected: waStatus?.whatsapp_status === 'connected', phone: waStatus?.phone || '0422-2537239' }}
              waChats={sessions}
              salesCalls={salesCalls}
              supportTickets={supportTickets}
              onNavigatePanelTab={setActiveTab}
              showToast={showToast}
              DEFAULT_CARLOS_GLOBAL_CONFIG={DEFAULT_CARLOS_GLOBAL_CONFIG}
              FIXED_CORE_AGENTS_FALLBACK={FIXED_CORE_AGENTS_FALLBACK}
              DEMO_URL={DEMO_URL}
            />
          </div>
        )}
        </main>

        {/* PIE DE PÁGINA FISCAL DEL PANEL DE IA CONDO */}
        <footer className="ia-panel-footer">
          <div>
            © {new Date().getFullYear()} <strong style={{ color: '#52616b' }}>SOLUCIONES DIGITALES CREAPPTIVAS C.A.</strong> — Todos los derechos reservados.
          </div>
          <div style={{ fontSize: '0.72rem', marginTop: '0.15rem' }}>
            RIF: <strong style={{ color: '#52616b' }}>J508901061</strong>
          </div>
        </footer>
      </div>

      {/* =====================================================================
          MODAL 1 (PASO 1): REGISTRAR NUEVO LEAD MANUALMENTE DESDE EL PANEL
          ===================================================================== */}
      <dialog ref={newLeadDialogRef} aria-labelledby="new-lead-dialog-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #d5e2dd', paddingBottom: '0.75rem' }}>
          <div>
            <h2 id="new-lead-dialog-title" style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0f766e' }}>
              ➕ Registrar Comunidad en el Túnel de Instalación y Planes Premium
            </h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: '#52616b' }}>
              Asigna por zona geográfica, clasifica si es Junta o Vecino (Puente) y prepara su Demo, Carga IA Gratis o Reloj de 30 días Premium.
            </p>
          </div>
          <button
            type="button"
            onClick={() => newLeadDialogRef.current?.close()}
            style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', borderRadius: '8px', padding: '0.35rem 0.7rem', cursor: 'pointer', fontWeight: '700' }}
          >
            ✕ Cerrar
          </button>
        </div>

        <form onSubmit={handleCreateManualLead} style={{ display: 'grid', gap: '0.9rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '0.75rem' }}>
            <div>
              <label htmlFor="nl-condo" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
                1. Nombre del Condominio o Conjunto *
              </label>
              <input
                id="nl-condo"
                type="text"
                required
                placeholder="Ej. Residencias Altamira Suites"
                value={newLeadForm.condoName}
                onChange={e => setNewLeadForm({ ...newLeadForm, condoName: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              />
            </div>

            <div>
              <label htmlFor="nl-units" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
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
                  style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                />
                <select
                  aria-label="Tipo de vivienda"
                  value={newLeadForm.unitType}
                  onChange={e => setNewLeadForm({ ...newLeadForm, unitType: e.target.value })}
                  style={{ padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                >
                  <option value="Apartamentos">Apartamentos</option>
                  <option value="Casas">Casas / Townhouses</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '0.75rem' }}>
            <div>
              <label htmlFor="nl-access" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
                3. ¿Tiene Control de Acceso? *
              </label>
              <select
                id="nl-access"
                value={newLeadForm.hasAccessControl}
                onChange={e => setNewLeadForm({ ...newLeadForm, hasAccessControl: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#065f46', border: '1px solid rgba(74,222,128,0.35)', fontWeight: '600' }}
              >
                <option value="Sí (Portón / Garita)">✅ Sí tiene Portón / Garita</option>
                <option value="No">❌ Sin Control de Acceso</option>
              </select>
            </div>

            <div>
              <label htmlFor="nl-areas" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
                4. Áreas Comunes Reservables (Demo)
              </label>
              <input
                id="nl-areas"
                type="text"
                placeholder="Ej. Salón de fiesta, Cancha, Parrillera"
                value={newLeadForm.reservableAreas}
                onChange={e => setNewLeadForm({ ...newLeadForm, reservableAreas: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              />
            </div>

            <div>
              <label htmlFor="nl-zone" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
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
                  style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                />
                <select
                  aria-label="Zona de Venezuela"
                  value={newLeadForm.zone}
                  onChange={e => setNewLeadForm({ ...newLeadForm, zone: e.target.value })}
                  style={{ maxWidth: '155px', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f766e', border: '1px solid #a7f3d0', fontSize: '0.76rem' }}
                >
                  <option value="">Auto-detectar</option>
                  {VENEZUELA_ZONES.map(z => (
                    <option key={z.id} value={z.id}>{z.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '0.75rem', padding: '0.7rem', borderRadius: '10px', background: '#f5f3ff', border: '1px solid rgba(192, 132, 252, 0.3)' }}>
            <div>
              <label htmlFor="nl-comm-role" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#6d28d9', marginBottom: '0.25rem' }}>
                🏛️ Rol en la Comunidad
              </label>
              <select
                id="nl-comm-role"
                value={newLeadForm.communityRole}
                onChange={e => setNewLeadForm({ ...newLeadForm, communityRole: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              >
                <option value="junta">🏛️ Junta Directiva / Administrador</option>
                <option value="vecino">🏡 Vecino (Hacer Puente con su Junta)</option>
              </select>
            </div>

            <div>
              <label htmlFor="nl-init-status" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#6d28d9', marginBottom: '0.25rem' }}>
                🚀 Etapa Inicial en el Túnel
              </label>
              <select
                id="nl-init-status"
                value={newLeadForm.initialStatus}
                onChange={e => setNewLeadForm({ ...newLeadForm, initialStatus: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#6d28d9', border: '1px solid rgba(192,132,252,0.35)', fontWeight: '700' }}
              >
                <option value="pendiente">1. Lead / Diagnóstico Inicial</option>
                <option value="visita_demo">2. Demo Personalizado / Puente Junta</option>
                <option value="carga_ia">3. Subiendo Archivos con IA / Alta Gratis</option>
                <option value="prueba_ia_30d">4. Ya Instalado • Iniciar 30d IA Gratis</option>
              </select>
            </div>

            <div>
              <label htmlFor="nl-mrr" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#065f46', marginBottom: '0.25rem' }}>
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
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#065f46', border: '1px solid #a7f3d0', fontWeight: '700' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '0.75rem' }}>
            <div>
              <label htmlFor="nl-client" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
                Persona de Contacto *
              </label>
              <input
                id="nl-client"
                type="text"
                required
                placeholder="Nombre y Apellido"
                value={newLeadForm.clientName}
                onChange={e => setNewLeadForm({ ...newLeadForm, clientName: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              />
            </div>

            <div>
              <label htmlFor="nl-phone" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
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
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              />
            </div>

            <div>
              <label htmlFor="nl-email" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
                Correo Electrónico
              </label>
              <input
                id="nl-email"
                type="email"
                placeholder="contacto@condominio.com"
                value={newLeadForm.email}
                onChange={e => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              />
            </div>
          </div>

          <div className="panel-3col-grid" style={{ padding: '0.75rem', background: '#ecfdf5', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
            <div>
              <label htmlFor="nl-date" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#0f766e', marginBottom: '0.25rem' }}>
                📅 Fecha para Llamar / Contactar
              </label>
              <input
                id="nl-date"
                type="date"
                value={newLeadForm.contactDate}
                onChange={e => setNewLeadForm({ ...newLeadForm, contactDate: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              />
            </div>

            <div>
              <label htmlFor="nl-time" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#0f766e', marginBottom: '0.25rem' }}>
                ⏰ Hora del Contacto
              </label>
              <input
                id="nl-time"
                type="time"
                value={newLeadForm.contactTime}
                onChange={e => setNewLeadForm({ ...newLeadForm, contactTime: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              />
            </div>

            <div>
              <label htmlFor="nl-channel" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#0f766e', marginBottom: '0.25rem' }}>
                📱 Vía de Contacto Concertada
              </label>
              <select
                id="nl-channel"
                value={newLeadForm.contactChannel}
                onChange={e => setNewLeadForm({ ...newLeadForm, contactChannel: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
              >
                <option value="llamada">📞 Llamada Telefónica</option>
                <option value="whatsapp">💬 Mensaje de WhatsApp</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="nl-notes" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
              Notas o Requerimientos del Condominio
            </label>
            <textarea
              id="nl-notes"
              rows={2}
              placeholder="Ej. Junta de condominio interesada en automatizar recibos y conciliación bancaria..."
              value={newLeadForm.notes}
              onChange={e => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
              style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.25rem' }}>
            <button
              type="button"
              onClick={() => newLeadDialogRef.current?.close()}
              style={{ padding: '0.7rem 1.2rem', borderRadius: '8px', background: '#f1f5f3', color: '#334155', border: 'none', fontWeight: '700', cursor: 'pointer' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{ padding: '0.7rem 1.4rem', borderRadius: '8px', background: 'linear-gradient(135deg, #0b5d40 0%, #0f766e 100%)', color: '#fff', border: 'none', fontWeight: '800', cursor: 'pointer' }}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid #d5e2dd', paddingBottom: '0.75rem' }}>
              <div>
                <h2 id="outcome-dialog-title" style={{ margin: 0, fontSize: '1.18rem', fontWeight: '800', color: '#0f766e' }}>
                  📞 Contacto Comercial, Transcripción IA y Resultado — {activeOutcomeCall.condoName || 'Condominio'}
                </h2>
                <div style={{ fontSize: '0.82rem', color: '#334155', marginTop: '0.25rem' }}>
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
                style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', borderRadius: '8px', padding: '0.35rem 0.7rem', cursor: 'pointer', fontWeight: '700' }}
              >
                ✕ Cerrar
              </button>
            </div>

            {/* SECCIÓN SUPERIOR (PASO 6): TRANSCRIPCIÓN DE LA LLAMADA EN VIVO O SUBIDA DE AUDIO + RESUMEN IA */}
            <div style={{
              padding: '1rem',
              borderRadius: '12px',
              background: '#f5f3ff',
              border: '1px solid rgba(192, 132, 252, 0.4)',
              marginBottom: '1.1rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: '800', color: '#6d28d9' }}>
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
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    color: '#0f766e',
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
                      color: '#065f46',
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
                  <label htmlFor="oc-transcript" style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', marginBottom: '0.25rem' }}>
                    Transcripción completa de la conversación (o dicta / pega aquí):
                  </label>
                  <textarea
                    id="oc-transcript"
                    rows={4}
                    placeholder="Pulsa 'Iniciar Transcripción por Micrófono' durante la llamada en altavoz o escribe aquí lo conversado con el cliente..."
                    value={outcomeForm.rawTranscript}
                    onChange={e => setOutcomeForm({ ...outcomeForm, rawTranscript: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd', fontSize: '0.78rem' }}
                  />
                </div>

                <div>
                  <label htmlFor="oc-aisummary" style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#6d28d9', marginBottom: '0.25rem' }}>
                    🧠 Resumen Ejecutivo extraído por IA (Acuerdos, Dudas y Compromisos):
                  </label>
                  <textarea
                    id="oc-aisummary"
                    rows={4}
                    placeholder="Al pulsar 'Extraer Resumen Ejecutivo con IA', Gemini Flash resumirá aquí todos los puntos clave de la llamada..."
                    value={outcomeForm.aiSummary}
                    onChange={e => setOutcomeForm({ ...outcomeForm, aiSummary: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#f3e8ff', border: '1px solid rgba(192,132,252,0.4)', fontSize: '0.78rem' }}
                  />
                </div>
              </div>
            </div>

            {/* SECCIÓN INFERIOR (PASO 5): RESULTADO DEL CONTACTO Y RE-AGENDAMIENTO AUTOMÁTICO */}
            <form onSubmit={handleSubmitContactOutcome} style={{ display: 'grid', gap: '0.85rem' }}>
              <div className="panel-1-2-grid">
                <div>
                  <label htmlFor="oc-method" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.25rem' }}>
                    Vía del Contacto Realizado
                  </label>
                  <select
                    id="oc-method"
                    value={outcomeForm.contactMethod}
                    onChange={e => setOutcomeForm({ ...outcomeForm, contactMethod: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                  >
                    <option value="llamada">📞 Llamada Telefónica</option>
                    <option value="whatsapp">💬 Conversación por WhatsApp</option>
                    <option value="videollamada">💻 Videollamada / Demo en Vivo</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="oc-outcome" style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: '#065f46', marginBottom: '0.25rem' }}>
                    ¿Cuál fue el Resultado de este Contacto? (Paso 5 y Actualización del Túnel Paso 7) *
                  </label>
                  <select
                    id="oc-outcome"
                    value={outcomeForm.outcome}
                    onChange={e => setOutcomeForm({ ...outcomeForm, outcome: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', background: '#f8faf9', color: '#065f46', border: '1px solid rgba(74, 222, 128, 0.45)', fontWeight: '700' }}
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
                background: '#fffbeb',
                border: '1px solid #fde68a'
              }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#b45309', marginBottom: '0.45rem' }}>
                  📅 ¿Requiere volver a contactar o agendar el Demo / Seguimiento? (Genera alarma .ics y notificación al celular):
                </div>
                <div className="panel-3col-grid">
                  <div>
                    <label htmlFor="oc-nextdate" style={{ display: 'block', fontSize: '0.75rem', color: '#334155', marginBottom: '0.2rem' }}>
                      Fecha del Próximo Contacto
                    </label>
                    <input
                      id="oc-nextdate"
                      type="date"
                      value={outcomeForm.nextContactDate}
                      onChange={e => setOutcomeForm({ ...outcomeForm, nextContactDate: e.target.value })}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                    />
                  </div>

                  <div>
                    <label htmlFor="oc-nexttime" style={{ display: 'block', fontSize: '0.75rem', color: '#334155', marginBottom: '0.2rem' }}>
                      Hora del Próximo Contacto
                    </label>
                    <input
                      id="oc-nexttime"
                      type="time"
                      value={outcomeForm.nextContactTime}
                      onChange={e => setOutcomeForm({ ...outcomeForm, nextContactTime: e.target.value })}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                    />
                  </div>

                  <div>
                    <label htmlFor="oc-nextchan" style={{ display: 'block', fontSize: '0.75rem', color: '#334155', marginBottom: '0.2rem' }}>
                      Medio para el Próximo Contacto
                    </label>
                    <select
                      id="oc-nextchan"
                      value={outcomeForm.nextContactChannel}
                      onChange={e => setOutcomeForm({ ...outcomeForm, nextContactChannel: e.target.value })}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                    >
                      <option value="llamada">📞 Llamar por Teléfono</option>
                      <option value="whatsapp">💬 Escribir por WhatsApp</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="panel-2col-grid">
                <div>
                  <label htmlFor="oc-notes" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
                    Observaciones adicionales del Agente Comercial
                  </label>
                  <input
                    id="oc-notes"
                    type="text"
                    placeholder="Ej. Solicitaron propuesta formal para presentar el jueves..."
                    value={outcomeForm.notes}
                    onChange={e => setOutcomeForm({ ...outcomeForm, notes: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                  />
                </div>

                <div>
                  <label htmlFor="oc-nexttask" style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', color: '#334155', marginBottom: '0.25rem' }}>
                    Próxima Tarea Obligatoria (Se actualiza automáticamente o personalízala)
                  </label>
                  <input
                    id="oc-nexttask"
                    type="text"
                    placeholder="Se generará automáticamente según el resultado si lo dejas en blanco"
                    value={outcomeForm.nextTask}
                    onChange={e => setOutcomeForm({ ...outcomeForm, nextTask: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', background: '#f8faf9', color: '#0f172a', border: '1px solid #d5e2dd' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() => outcomeDialogRef.current?.close()}
                  style={{ padding: '0.7rem 1.2rem', borderRadius: '8px', background: '#f1f5f3', color: '#334155', border: 'none', fontWeight: '700', cursor: 'pointer' }}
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
            background: '#ffffff',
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
              background: '#ffffff',
              border: '1px solid #a7f3d0',
              borderRadius: '18px',
              padding: '1.35rem',
              color: '#0f172a',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.22)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <strong style={{ fontSize: '1.05rem' }}>📱 Conexión WhatsApp IA Condo</strong>
              <button
                type="button"
                onClick={() => setShowWaReconnectModal(false)}
                style={{
                  background: '#f1f5f3',
                  border: 'none',
                  color: '#334155',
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
                background: waStatus?.whatsapp_status === 'connected' ? '#ecfdf5' : '#fffbeb',
                border: `1px solid ${waStatus?.whatsapp_status === 'connected' ? '#a7f3d0' : '#fde68a'}`,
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
                <div style={{ fontSize: '0.8rem', color: '#065f46' }}>
                  Línea activa: <strong>{waStatus.whatsapp_connected_user}</strong>
                </div>
              )}
              {waStatus?.error && (
                <div style={{ fontSize: '0.78rem', color: '#b91c1c', marginTop: '0.25rem' }}>
                  Detalle: {waStatus.error}
                </div>
              )}
            </div>

            {waStatus?.whatsapp_status !== 'connected' && waStatus?.whatsapp_qr_data_url ? (
              <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.82rem', color: '#334155', marginBottom: '0.6rem' }}>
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
              <div style={{ textAlign: 'center', padding: '1rem', borderRadius: '12px', background: '#ffffff', border: '1px dashed #d5e2dd', marginBottom: '1rem', fontSize: '0.82rem', color: '#52616b' }}>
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
                  border: '1px solid #d5e2dd',
                  background: 'transparent',
                  color: '#0f172a',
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
