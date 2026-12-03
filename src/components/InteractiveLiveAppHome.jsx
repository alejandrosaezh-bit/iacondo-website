import React, { useState, useEffect, useRef } from 'react';

const INITIAL_DEMO_RESIDENTS = [
  { id: 'demo_res_1', unit: 'Apto 1-A', owner: 'María Gabriela Torres', phone: '+58 414-5550101', balanceUSD: 0, status: 'solvente', isDemo: true },
  { id: 'demo_res_2', unit: 'Apto 2-B', owner: 'Carlos Eduardo Rojas', phone: '+58 412-5550102', balanceUSD: 70, status: 'moroso', isDemo: true },
  { id: 'demo_res_3', unit: 'Apto 3-A', owner: 'Ana Sofía Delgado', phone: '+58 424-5550103', balanceUSD: 0, status: 'solvente', isDemo: true },
  { id: 'demo_res_4', unit: 'Apto 4-B', owner: 'Familia Demo Visitante', phone: '+58 414-5550104', balanceUSD: 35, status: 'pendiente', isDemo: true },
  { id: 'demo_res_5', unit: 'Apto 5-C', owner: 'Luis Enrique Mendoza', phone: '+58 416-5550105', balanceUSD: 0, status: 'solvente', isDemo: true }
];

const INITIAL_DEMO_EXPENSES = [
  { id: 'demo_exp_1', concept: 'Mantenimiento Bomba Hidroneumática', category: 'Mantenimiento', amountUSD: 240, date: '02/12', aiMatch: 'Factura escaneada por IA (99% conf.)', isDemo: true },
  { id: 'demo_exp_2', concept: 'Servicio de Vigilancia 24/7 (Quincena)', category: 'Seguridad', amountUSD: 680, date: '01/12', aiMatch: 'Conciliado con Banesco Ref. 88421', isDemo: true },
  { id: 'demo_exp_3', concept: 'Limpieza Áreas Comunes y Jardinería', category: 'Operación', amountUSD: 195, date: '29/11', aiMatch: 'Sugerido desde extracto bancario', isDemo: true },
  { id: 'demo_exp_4', concept: 'Electricidad Áreas Comunes y Ascensores', category: 'Servicios', amountUSD: 145, date: '28/11', aiMatch: 'Pago recurrente validado por IA', isDemo: true }
];

const INITIAL_DEMO_PASSES = [
  { id: 'demo_pass_1', type: 'visitor', name: 'Ricardo Morales', docOrCompany: 'V-18.442.190 · Placa AB412CD', validity: 'Hoy hasta 10:00 PM', code: 'QR-849201', status: 'activo', isDemo: true },
  { id: 'demo_pass_2', type: 'delivery', name: 'Farmatodo Express', docOrCompany: 'Delivery motorizado · 2 horas', validity: 'Vigente 2h', code: 'DLV-3041', status: 'en_camino', isDemo: true }
];

const INITIAL_DEMO_NEWS = [
  { id: 'demo_news_1', title: 'Mantenimiento preventivo de tanques de agua', date: 'Vigente hasta el viernes', body: 'El equipo técnico realizará limpieza de tanques de 9:00 AM a 12:30 PM. El servicio se restablecerá automáticamente.', isDemo: true },
  { id: 'demo_news_2', title: 'Nuevo acceso rápido con QR en Garita Principal', date: 'Publicado por Junta Directiva', body: 'Ya puedes anunciar visitas y deliverys desde IA Condo o escribiendo a tu Agente IA por WhatsApp para ingreso sin esperas.', isDemo: true }
];

const BCV_RATE_DEMO = 52.4;

function buildAppSsoUrl(sessionPayload, targetPath = '/') {
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const base = isLocal ? 'http://localhost:5173' : 'https://app.iacondo.com';
  const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  if (sessionPayload && sessionPayload.token) {
    try {
      const encoded = btoa(encodeURIComponent(JSON.stringify(sessionPayload)));
      const sep = cleanPath.includes('?') ? '&' : '?';
      return `${base}${cleanPath}${sep}sso=${encodeURIComponent(encoded)}`;
    } catch {
      return `${base}${cleanPath}`;
    }
  }
  return `${base}${cleanPath}`;
}

function normalizePhoneInput(raw) {
  return String(raw || '').trim().replace(/[^\d+]/g, '');
}

function countLinks(links) {
  if (!links) return 0;
  return (
    (Array.isArray(links.condominiums) ? links.condominiums.length : 0) +
    (Array.isArray(links.garitas) ? links.garitas.length : 0) +
    (Array.isArray(links.visitorPasses) ? links.visitorPasses.length : 0) +
    (Array.isArray(links.deliveries) ? links.deliveries.length : 0)
  );
}

export default function InteractiveLiveAppHome({
  apiBase = 'https://api.iacondo.com',
  onOpenInfo,
  onOpenPlanes
}) {
  // Rol activo de la interfaz viva ('resident' | 'board')
  const [activeRole, setActiveRole] = useState('resident');
  const [boardSubTab, setBoardSubTab] = useState('overview'); // 'overview' | 'residents' | 'expenses' | 'garita'
  const [residentFilter, setResidentFilter] = useState('todos');

  // Datos de cuenta / autenticación por teléfono + OTP
  const [authState, setAuthState] = useState(() => {
    try {
      const saved = localStorage.getItem('iacondo_web_live_auth');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Perfil del condominio (inicia en DEMO, cambia a REAL cuando guarda progresivamente)
  const [condoProfile, setCondoProfile] = useState({
    name: 'Res. Parque Los Naranjos',
    condominiumType: 'Edificio',
    unitsCount: 48,
    apartmentNumber: 'Apto 4-B',
    monthlyFeeUSD: 35,
    billingMethod: 'alicuota',
    garitaName: 'Garita Principal',
    garitaPhone: '+58 412-5550199',
    garitaConnected: true,
    garitaIsDemo: true,
    isDemo: true
  });

  // Colecciones interactivas DEMO + REALES
  const [residents, setResidents] = useState(INITIAL_DEMO_RESIDENTS);
  const [expenses, setExpenses] = useState(INITIAL_DEMO_EXPENSES);
  const [passes, setPasses] = useState(INITIAL_DEMO_PASSES);
  const [news, setNews] = useState(INITIAL_DEMO_NEWS);

  // Toast de estado
  const [toast, setToast] = useState('');
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 4500);
  };

  // Modales operativos de la app viva
  const [passModalType, setPassModalType] = useState(null); // null | 'visitor' | 'delivery'
  const [passForm, setPassForm] = useState({ name: '', docOrCompany: '', validity: 'Hoy (24 horas)', phone: '' });
  const [showAddResidentModal, setShowAddResidentModal] = useState(false);
  const [residentForm, setResidentForm] = useState({ unit: '', owner: '', phone: '', balanceUSD: '0' });
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({ concept: '', category: 'Mantenimiento', amountUSD: '' });
  const [showGaritaModal, setShowGaritaModal] = useState(false);
  const [garitaForm, setGaritaForm] = useState({ garitaName: '', garitaPhone: '', type: 'exclusive' });
  const [showReceiptShieldModal, setShowReceiptShieldModal] = useState(false);
  const [showNewsModal, setShowNewsModal] = useState(false);

  // Modal de Limpieza Progresiva Demo -> Real
  const [cleanupPrompt, setCleanupPrompt] = useState(null); // { moduleName, moduleLabel } | null
  const [cleanupDismissed, setCleanupDismissed] = useState(false);
  const [cleanupLoading, setCleanupLoading] = useState(false);

  // Modal de Login por Teléfono + OTP 6 dígitos (barra superior)
  const [showOtpLoginModal, setShowOtpLoginModal] = useState(false);
  const [otpModalStep, setOtpModalStep] = useState('phone'); // 'phone' | 'code' | 'links'
  const [otpModalPurpose, setOtpModalPurpose] = useState('login'); // 'login' | 'garita' | 'onboarding'
  const [otpModalPhone, setOtpModalPhone] = useState('');
  const [otpModalName, setOtpModalName] = useState('');
  const [otpModalCode, setOtpModalCode] = useState('');
  const [otpModalLoading, setOtpModalLoading] = useState(false);
  const [otpModalError, setOtpModalError] = useState('');
  const [otpModalInfo, setOtpModalInfo] = useState('');

  // Asistente IA de Implementación Progresiva (Sofía IA)
  const [assistantOpen, setAssistantOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 900;
    }
    return true;
  });
  const [assistantStep, setAssistantStep] = useState('name_role'); // 'name_role' | 'phone' | 'otp' | 'existing_links' | 'condo_details' | 'done'
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [onboardingDraft, setOnboardingDraft] = useState({
    fullName: '',
    roleIntent: 'board', // 'resident' | 'board' | 'garita'
    phone: '',
    condominiumName: '',
    condominiumType: 'Edificio',
    unitsCount: '40',
    apartmentNumber: '',
    garitaName: 'Garita Principal',
    garitaPhone: '',
    billingMethod: 'fixed',
    monthlyFeeUSD: '25'
  });
  const [assistantMessages, setAssistantMessages] = useState([
    {
      id: 'welcome_1',
      sender: 'sofia',
      text: '¡Hola! Soy Sofía, tu Asistente IA de IA Condo 👋. Ahora mismo estás probando en vivo nuestra app interactiva con un condominio DEMO. Puedes explorar todo libremente y, en menos de 2 minutos, convertimos esto en TU cuenta real con 30 días gratis de IA.'
    },
    {
      id: 'welcome_2',
      sender: 'sofia',
      text: 'Para comenzar, dime tu nombre completo y si eres Vecino, Miembro de Junta o Garita:'
    }
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (assistantOpen && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [assistantMessages, assistantOpen, assistantStep]);

  // Al iniciar en móvil, abrir un saludo compacto después de 1.8s si el usuario no lo ha tocado
  const mobileAutoGreetDoneRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth >= 900 || mobileAutoGreetDoneRef.current) return;
    mobileAutoGreetDoneRef.current = true;
    const timer = setTimeout(() => {
      setAssistantOpen(true);
    }, 1600);
    return () => clearTimeout(timer);
  }, []);

  // Sincronizar authState si ya existe
  useEffect(() => {
    if (authState?.condominium?.name) {
      setCondoProfile((prev) => ({
        ...prev,
        name: authState.condominium.name,
        condominiumType: authState.condominium.condominiumType || prev.condominiumType,
        unitsCount: authState.condominium.unitsCount || prev.unitsCount,
        apartmentNumber: authState.user?.apartmentNumber || prev.apartmentNumber,
        garitaPhone: authState.garita?.phone || prev.garitaPhone,
        garitaName: authState.garita?.name || prev.garitaName,
        garitaIsDemo: authState.garita ? false : prev.garitaIsDemo,
        isDemo: false
      }));
    }
  }, [authState]);

  const persistAuth = (nextAuth) => {
    setAuthState(nextAuth);
    try {
      if (nextAuth) {
        localStorage.setItem('iacondo_web_live_auth', JSON.stringify(nextAuth));
      } else {
        localStorage.removeItem('iacondo_web_live_auth');
      }
    } catch {
      // ignore storage errors
    }
  };

  // Computar estado DEMO vs REAL
  const demoResidentsCount = residents.filter((r) => r.isDemo).length;
  const demoExpensesCount = expenses.filter((e) => e.isDemo).length;
  const demoPassesCount = passes.filter((p) => p.isDemo).length;
  const demoNewsCount = news.filter((n) => n.isDemo).length;
  const totalDemoItems =
    demoResidentsCount +
    demoExpensesCount +
    demoPassesCount +
    demoNewsCount +
    (condoProfile.isDemo ? 1 : 0) +
    (condoProfile.garitaIsDemo ? 1 : 0);

  const realResidentsCount = residents.filter((r) => !r.isDemo).length;
  const realExpensesCount = expenses.filter((e) => !e.isDemo).length;
  const isVerifiedAccount = Boolean(authState?.phoneE164 || authState?.token || authState?.phoneToken);
  const onlyDemoForBilling = condoProfile.isDemo || (realResidentsCount === 0 && realExpensesCount === 0);

  const maybePromptDemoCleanup = (moduleName, moduleLabel) => {
    if (cleanupDismissed) return;
    const hasDemoInModule =
      (moduleName === 'residents' && demoResidentsCount > 0) ||
      (moduleName === 'expenses' && demoExpensesCount > 0) ||
      (moduleName === 'passes' && demoPassesCount > 0) ||
      (moduleName === 'garita' && totalDemoItems > 0) ||
      (moduleName === 'condominium' && totalDemoItems > 0);
    if (hasDemoInModule || totalDemoItems > 0) {
      setCleanupPrompt({ moduleName, moduleLabel });
    }
  };

  const handleClearDemoData = async (scope, moduleName) => {
    setCleanupLoading(true);
    const bearer = authState?.token || authState?.phoneToken || '';
    if (bearer) {
      try {
        await fetch(`${apiBase}/api/condo/clear-demo-data`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${bearer}`
          },
          body: JSON.stringify(scope === 'module' ? { scope: 'module', moduleName } : { scope: 'all' })
        });
      } catch {
        // continuar limpieza local sin bloquear experiencia
      }
    }

    if (scope === 'all') {
      setResidents((prev) => prev.filter((r) => !r.isDemo));
      setExpenses((prev) => prev.filter((e) => !e.isDemo));
      setPasses((prev) => prev.filter((p) => !p.isDemo));
      setNews((prev) => prev.filter((n) => !n.isDemo));
      setCondoProfile((prev) => ({ ...prev, isDemo: false, garitaIsDemo: false }));
      showToast('✨ Todos los datos DEMO fueron eliminados. Tu espacio opera solo con datos reales.');
    } else if (scope === 'module') {
      if (moduleName === 'residents') setResidents((prev) => prev.filter((r) => !r.isDemo));
      if (moduleName === 'expenses') setExpenses((prev) => prev.filter((e) => !e.isDemo));
      if (moduleName === 'passes') setPasses((prev) => prev.filter((p) => !p.isDemo));
      if (moduleName === 'news') setNews((prev) => prev.filter((n) => !n.isDemo));
      if (moduleName === 'garita') setCondoProfile((prev) => ({ ...prev, garitaIsDemo: false }));
      if (moduleName === 'condominium') setCondoProfile((prev) => ({ ...prev, isDemo: false }));
      showToast('🧹 Datos DEMO de esta sección eliminados correctamente.');
    }

    setCleanupLoading(false);
    setCleanupPrompt(null);
  };

  // ============================================================================
  // ACCIONES INTERACTIVAS EN LA APP VIVA
  // ============================================================================
  const handleCreatePass = (e) => {
    e.preventDefault();
    if (!passForm.name.trim()) return;
    const isDelivery = passModalType === 'delivery';
    const newPass = {
      id: `real_pass_${Date.now()}`,
      type: isDelivery ? 'delivery' : 'visitor',
      name: passForm.name.trim(),
      docOrCompany: passForm.docOrCompany.trim() || (isDelivery ? 'Delivery anunciado · 2 horas' : 'Visita anunciada'),
      validity: isDelivery ? 'Vigente 2h (Aviso a Garita)' : passForm.validity,
      code: `${isDelivery ? 'DLV' : 'QR'}-${Math.floor(100000 + Math.random() * 899999)}`,
      status: 'activo',
      isDemo: false
    };
    setPasses((prev) => [newPass, ...prev]);
    setPassForm({ name: '', docOrCompany: '', validity: 'Hoy (24 horas)', phone: '' });
    setPassModalType(null);
    showToast(
      isDelivery
        ? `🛵 Delivery "${newPass.name}" anunciado a ${condoProfile.garitaName} (${newPass.code}).`
        : `🎟️ Pase QR creado para ${newPass.name} (${newPass.code}) y notificado a vigilancia.`
    );
    maybePromptDemoCleanup('passes', 'Pases de Visita y Deliverys');
  };

  const handleAddRealResident = (e) => {
    e.preventDefault();
    if (!residentForm.unit.trim() || !residentForm.owner.trim()) return;
    const bal = Math.max(0, Number(residentForm.balanceUSD) || 0);
    const created = {
      id: `real_res_${Date.now()}`,
      unit: residentForm.unit.trim(),
      owner: residentForm.owner.trim(),
      phone: residentForm.phone.trim() || 'Por confirmar',
      balanceUSD: bal,
      status: bal > 0 ? 'moroso' : 'solvente',
      isDemo: false
    };
    setResidents((prev) => [created, ...prev]);
    setResidentForm({ unit: '', owner: '', phone: '', balanceUSD: '0' });
    setShowAddResidentModal(false);
    showToast(`✅ Vecino real ${created.unit} (${created.owner}) agregado al directorio.`);
    maybePromptDemoCleanup('residents', 'Directorio de Vecinos');
  };

  const handleAddRealExpense = (e) => {
    e.preventDefault();
    const amount = Number(expenseForm.amountUSD);
    if (!expenseForm.concept.trim() || !amount || amount <= 0) return;
    const todayLabel = new Date().toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit' });
    const created = {
      id: `real_exp_${Date.now()}`,
      concept: expenseForm.concept.trim(),
      category: expenseForm.category || 'Mantenimiento',
      amountUSD: amount,
      date: todayLabel,
      aiMatch: 'Registrado en vivo · Listo para conciliación IA',
      isDemo: false
    };
    setExpenses((prev) => [created, ...prev]);
    setExpenseForm({ concept: '', category: 'Mantenimiento', amountUSD: '' });
    setShowAddExpenseModal(false);
    showToast(`✅ Gasto real "${created.concept}" ($${amount} USD) registrado.`);
    maybePromptDemoCleanup('expenses', 'Gastos y Conciliación IA');
  };

  const handleSaveGaritaConfig = async (e) => {
    e.preventDefault();
    const cleanPhone = normalizePhoneInput(garitaForm.garitaPhone);
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 8) {
      showToast('⚠️ Ingresa un número de WhatsApp válido para la Garita.');
      return;
    }
    const nextName = garitaForm.garitaName.trim() || `Garita ${condoProfile.name}`;
    setCondoProfile((prev) => ({
      ...prev,
      garitaName: nextName,
      garitaPhone: cleanPhone,
      garitaConnected: true,
      garitaIsDemo: false
    }));
    setOnboardingDraft((prev) => ({ ...prev, garitaName: nextName, garitaPhone: cleanPhone }));
    setShowGaritaModal(false);

    const bearer = authState?.token || authState?.phoneToken || '';
    if (bearer) {
      try {
        await fetch(`${apiBase}/api/onboarding/progressive-save`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${bearer}`
          },
          body: JSON.stringify({
            fullName: authState?.identity?.fullName || onboardingDraft.fullName || 'Administrador IA Condo',
            phone: authState?.phoneE164 || onboardingDraft.phone || '',
            roleIntent: activeRole === 'board' ? 'board' : 'resident',
            condominiumName: condoProfile.isDemo ? onboardingDraft.condominiumName || 'Mi Condominio' : condoProfile.name,
            condominiumType: condoProfile.condominiumType,
            unitsCount: Number(condoProfile.unitsCount) || 40,
            apartmentNumber: condoProfile.apartmentNumber,
            garitaPhone: cleanPhone,
            garitaName: nextName,
            billingMethod: condoProfile.billingMethod,
            monthlyFeeUSD: Number(condoProfile.monthlyFeeUSD) || 25,
            seedDemoData: true,
            source: 'iacondo_web_chat'
          })
        });
        showToast(`🛡️ Garita "${nextName}" (${cleanPhone}) vinculada en IA Condo. Ya puede entrar con OTP.`);
      } catch {
        showToast(`🛡️ Garita "${nextName}" configurada. Verifica tu WhatsApp para sincronizarla en la nube.`);
      }
    } else {
      showToast(`🛡️ Garita "${nextName}" guardada localmente. Verifica tu WhatsApp con Sofía para activarla en la nube.`);
    }
    maybePromptDemoCleanup('garita', 'Configuración de Garita');
  };

  // ============================================================================
  // MODAL DE LOGIN POR TELÉFONO + OTP 6 DÍGITOS
  // ============================================================================
  const openOtpModal = (purpose = 'login') => {
    setOtpModalPurpose(purpose);
    setOtpModalError('');
    setOtpModalInfo('');
    if (authState?.links && countLinks(authState.links) > 0) {
      setOtpModalStep('links');
    } else {
      setOtpModalStep('phone');
    }
    setShowOtpLoginModal(true);
  };

  const handleOtpModalRequest = async (e) => {
    e.preventDefault();
    const clean = normalizePhoneInput(otpModalPhone);
    if (clean.replace(/\D/g, '').length < 8) {
      setOtpModalError('Ingresa un número de WhatsApp válido (ej. +58 414-1234567).');
      return;
    }
    setOtpModalLoading(true);
    setOtpModalError('');
    setOtpModalInfo('');
    try {
      const res = await fetch(`${apiBase}/api/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: clean, purpose: otpModalPurpose })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error || 'No pudimos enviar el código en este momento.');
      }
      setOtpModalInfo(
        data.message ||
          `Enviamos un código de 6 dígitos por WhatsApp al ${data.phoneE164 || clean}. Expira en ${Math.round((data.expiresInSeconds || 300) / 60)} min.`
      );
      setOtpModalStep('code');
    } catch (err) {
      setOtpModalError(err.message || 'Error solicitando el código OTP.');
    } finally {
      setOtpModalLoading(false);
    }
  };

  const handleOtpModalVerify = async (e) => {
    e.preventDefault();
    const cleanCode = String(otpModalCode || '').replace(/\D/g, '').slice(0, 6);
    if (cleanCode.length !== 6) {
      setOtpModalError('Ingresa el código exacto de 6 dígitos recibido en tu WhatsApp.');
      return;
    }
    setOtpModalLoading(true);
    setOtpModalError('');
    try {
      const res = await fetch(`${apiBase}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: normalizePhoneInput(otpModalPhone),
          code: cleanCode,
          ...(otpModalName.trim() ? { fullName: otpModalName.trim() } : {})
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error || 'Código incorrecto o expirado.');
      }
      const nextAuth = {
        phoneE164: data.phoneE164 || normalizePhoneInput(otpModalPhone),
        phoneToken: data.phoneToken || data.session?.token || '',
        token: data.session?.token || data.phoneToken || '',
        identity: data.identity || { fullName: otpModalName.trim() },
        links: data.links || { condominiums: [], garitas: [], visitorPasses: [], deliveries: [] },
        defaultContext: data.defaultContext || null,
        session: data.session || null
      };
      persistAuth(nextAuth);
      setOtpModalStep('links');
      showToast(`✅ Teléfono ${nextAuth.phoneE164} verificado correctamente.`);
    } catch (err) {
      setOtpModalError(err.message || 'No se pudo verificar el código.');
    } finally {
      setOtpModalLoading(false);
    }
  };

  // ============================================================================
  // ASISTENTE IA DE IMPLEMENTACIÓN PROGRESIVA (SOFÍA IA)
  // ============================================================================
  const pushSofia = (text) => {
    setAssistantMessages((prev) => [...prev, { id: `sofia_${Date.now()}_${Math.random()}`, sender: 'sofia', text }]);
  };
  const pushUser = (text) => {
    setAssistantMessages((prev) => [...prev, { id: `user_${Date.now()}_${Math.random()}`, sender: 'user', text }]);
  };

  const handleAssistantNameRoleSubmit = (e) => {
    e.preventDefault();
    const name = onboardingDraft.fullName.trim();
    if (!name) return;
    const roleLabel =
      onboardingDraft.roleIntent === 'board'
        ? 'Miembro de Junta Directiva'
        : onboardingDraft.roleIntent === 'garita'
        ? 'Garita / Vigilancia'
        : 'Vecino / Propietario';
    pushUser(`Soy ${name} (${roleLabel})`);
    if (onboardingDraft.roleIntent === 'board') {
      setActiveRole('board');
    } else if (onboardingDraft.roleIntent === 'resident') {
      setActiveRole('resident');
    }
    pushSofia(
      `¡Mucho gusto, ${name}! 😊 Para guardar tu progreso real y activar tus 30 días gratis de IA, indícame tu número de WhatsApp (ej. +58 414-1234567). Te enviaré un código de 6 dígitos para verificarlo al instante.`
    );
    setAssistantStep('phone');
  };

  const handleAssistantRequestOtp = async (e) => {
    e.preventDefault();
    const cleanPhone = normalizePhoneInput(onboardingDraft.phone);
    if (cleanPhone.replace(/\D/g, '').length < 8) {
      pushSofia('⚠️ Por favor verifica que el número incluya código de área o país (ej. +58 414-1234567).');
      return;
    }
    pushUser(`Mi WhatsApp es ${cleanPhone}`);
    setAssistantBusy(true);
    try {
      const purpose = onboardingDraft.roleIntent === 'garita' ? 'garita' : 'onboarding';
      const res = await fetch(`${apiBase}/api/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone, purpose })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error || 'No se pudo enviar el código OTP.');
      }
      setOnboardingDraft((prev) => ({ ...prev, phone: data.phoneE164 || cleanPhone }));
      pushSofia(
        `📲 ¡Listo! Nuestro Agente IA acaba de enviarte un código de 6 dígitos por WhatsApp al ${data.phoneE164 || cleanPhone}. Cópialo o escríbelo aquí abajo para verificar tu identidad:`
      );
      setAssistantStep('otp');
    } catch (err) {
      pushSofia(
        `⚠️ ${err.message || 'No pudimos conectar con el envío de WhatsApp en este momento.'} Verifica tu número e intenta de nuevo, o escríbenos por WhatsApp si persiste.`
      );
    } finally {
      setAssistantBusy(false);
    }
  };

  const handleAssistantVerifyOtp = async (e) => {
    e.preventDefault();
    const code = String(assistantInput || '').replace(/\D/g, '').slice(0, 6);
    if (code.length !== 6) {
      pushSofia('Por favor escribe exactamente los 6 dígitos del código que recibiste en WhatsApp.');
      return;
    }
    pushUser(`Código: ${code}`);
    setAssistantInput('');
    setAssistantBusy(true);
    try {
      const res = await fetch(`${apiBase}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: normalizePhoneInput(onboardingDraft.phone),
          code,
          fullName: onboardingDraft.fullName.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error || 'Código inválido o expirado.');
      }

      const nextAuth = {
        phoneE164: data.phoneE164 || normalizePhoneInput(onboardingDraft.phone),
        phoneToken: data.phoneToken || data.session?.token || '',
        token: data.session?.token || data.phoneToken || '',
        identity: data.identity || { fullName: onboardingDraft.fullName.trim() },
        links: data.links || { condominiums: [], garitas: [], visitorPasses: [], deliveries: [] },
        defaultContext: data.defaultContext || null,
        session: data.session || null
      };
      persistAuth(nextAuth);

      const linksTotal = countLinks(nextAuth.links);
      if (linksTotal > 0) {
        pushSofia(
          `✅ ¡Teléfono verificado! Encontré ${linksTotal} vínculo(s) activo(s) asociados a tu número (${nextAuth.links.condominiums?.length || 0} condominio(s), ${nextAuth.links.garitas?.length || 0} garita(s), ${(nextAuth.links.visitorPasses?.length || 0) + (nextAuth.links.deliveries?.length || 0)} pase(s)). Puedes entrar directo a tu app real o configurar un nuevo condominio aquí mismo:`
        );
        setAssistantStep('existing_links');
      } else {
        pushSofia(
          `✅ ¡Excelente ${onboardingDraft.fullName.split(' ')[0]}! Tu WhatsApp ${nextAuth.phoneE164} quedó verificado con 30 días gratis de IA. Ahora dime el nombre de tu Conjunto/Condominio (o calle cerrada), tu casa/apto y el WhatsApp de la Garita para crearlo en vivo:`
        );
        setAssistantStep('condo_details');
      }
    } catch (err) {
      pushSofia(`❌ ${err.message || 'El código no coincide o expiró.'} Intenta ingresarlo de nuevo o pide uno nuevo.`);
    } finally {
      setAssistantBusy(false);
    }
  };

  const handleAssistantProgressiveSave = async (e) => {
    e.preventDefault();
    const condoName = onboardingDraft.condominiumName.trim();
    if (!condoName) {
      pushSofia('Indícame por favor el nombre de tu Condominio, Edificio o Calle Cerrada.');
      return;
    }
    const cleanGaritaPhone = normalizePhoneInput(onboardingDraft.garitaPhone);
    pushUser(
      `Condominio: ${condoName} (${onboardingDraft.condominiumType}, ${onboardingDraft.unitsCount || 40} unid.) · Unidad: ${onboardingDraft.apartmentNumber || 'Principal'}${cleanGaritaPhone ? ` · Garita: ${cleanGaritaPhone}` : ''}`
    );
    setAssistantBusy(true);

    const bearer = authState?.phoneToken || authState?.token || '';
    try {
      const res = await fetch(`${apiBase}/api/onboarding/progressive-save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(bearer ? { Authorization: `Bearer ${bearer}` } : {})
        },
        body: JSON.stringify({
          fullName: onboardingDraft.fullName.trim() || authState?.identity?.fullName || 'Usuario IA Condo',
          phone: authState?.phoneE164 || normalizePhoneInput(onboardingDraft.phone),
          roleIntent: onboardingDraft.roleIntent,
          condominiumName: condoName,
          condominiumType: onboardingDraft.condominiumType,
          unitsCount: Math.max(1, Number(onboardingDraft.unitsCount) || 40),
          apartmentNumber: onboardingDraft.apartmentNumber.trim() || '1-A',
          garitaPhone: cleanGaritaPhone,
          garitaName: onboardingDraft.garitaName.trim() || `Garita ${condoName}`,
          billingMethod: onboardingDraft.billingMethod || 'fixed',
          monthlyFeeUSD: Math.max(1, Number(onboardingDraft.monthlyFeeUSD) || 25),
          seedDemoData: true,
          source: 'iacondo_web_chat'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error || 'No se pudo guardar la configuración.');
      }

      const updatedAuth = {
        ...(authState || {}),
        token: data.token || authState?.token || authState?.phoneToken || '',
        condominium: data.condominium || { name: condoName },
        user: data.user || authState?.user || { fullName: onboardingDraft.fullName, apartmentNumber: onboardingDraft.apartmentNumber },
        garita: data.garita || (cleanGaritaPhone ? { name: onboardingDraft.garitaName || `Garita ${condoName}`, phone: cleanGaritaPhone } : null),
        links: data.links || authState?.links,
        hasDemoData: data.hasDemoData !== false
      };
      persistAuth(updatedAuth);

      setCondoProfile((prev) => ({
        ...prev,
        name: data.condominium?.name || condoName,
        condominiumType: onboardingDraft.condominiumType,
        unitsCount: Math.max(1, Number(onboardingDraft.unitsCount) || 40),
        apartmentNumber: onboardingDraft.apartmentNumber.trim() || '1-A',
        monthlyFeeUSD: Math.max(1, Number(onboardingDraft.monthlyFeeUSD) || 25),
        billingMethod: onboardingDraft.billingMethod,
        garitaName: data.garita?.name || onboardingDraft.garitaName.trim() || `Garita ${condoName}`,
        garitaPhone: data.garita?.phone || cleanGaritaPhone || prev.garitaPhone,
        garitaConnected: Boolean(data.garita || cleanGaritaPhone || prev.garitaConnected),
        garitaIsDemo: cleanGaritaPhone ? false : prev.garitaIsDemo,
        isDemo: false
      }));

      pushSofia(
        `🎉 ¡Tu condominio "${condoName}" ya está creado en vivo en IA Condo!${cleanGaritaPhone ? ` Además vinculamos la Garita (${cleanGaritaPhone}) para que vigilancia pueda entrar con su propio código OTP.` : ''} Ya notificamos a nuestro equipo para acompañarte en tus 30 días gratis de IA.`
      );
      setAssistantStep('done');
      showToast(`🚀 ¡${condoName} creado y sincronizado con éxito!`);
      maybePromptDemoCleanup('condominium', 'tu nuevo Condominio');
    } catch (err) {
      pushSofia(`⚠️ ${err.message || 'Hubo un detalle guardando tu condominio.'} Puedes reintentar en segundos.`);
    } finally {
      setAssistantBusy(false);
    }
  };

  // KPIs calculados dinámicamente de los registros activos (DEMO + REAL)
  const totalExpensesUSD = expenses.reduce((sum, e) => sum + (Number(e.amountUSD) || 0), 0);
  const totalDebtUSD = residents.reduce((sum, r) => sum + (Number(r.balanceUSD) || 0), 0);
  const solventCount = residents.filter((r) => (Number(r.balanceUSD) || 0) <= 0).length;
  const collectionPct = residents.length > 0 ? Math.round((solventCount / residents.length) * 100) : 100;
  const filteredResidents = residents.filter((r) => {
    if (residentFilter === 'solvente') return (Number(r.balanceUSD) || 0) <= 0;
    if (residentFilter === 'moroso') return (Number(r.balanceUSD) || 0) > 0;
    return true;
  });

  const ssoLaunchPayload = authState?.token
    ? {
        token: authState.token,
        ...(authState.user || {}),
        ...(authState.session?.user || {}),
        phone: authState.phoneE164,
        condominium: authState.condominium || authState.links?.condominiums?.[0] || undefined
      }
    : null;

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: '#060d18', color: '#f8fafc', overflowX: 'clip' }}>
      {/* BARRA SUPERIOR LIMPIA DE IA CONDO */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          background: 'rgba(6, 13, 24, 0.94)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(56, 189, 248, 0.18)',
          padding: '0.6rem 3.5%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.55rem'
        }}
      >
        {/* Logo + Estado Interactivo / Cuenta Real */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: '900', fontSize: 'clamp(0.95rem, 0.85rem + 0.6vw, 1.22rem)' }}>
            <img src="/logo-iacondo.png" alt="Logo IA Condo" style={{ width: '30px', height: '30px', objectFit: 'contain' }} />
            <span>IACONDO<span style={{ color: '#0ea5e9' }}>.COM</span></span>
          </div>
          <span
            style={{
              padding: '0.22rem 0.62rem',
              borderRadius: '999px',
              fontSize: '0.7rem',
              fontWeight: '900',
              letterSpacing: '0.3px',
              background: isVerifiedAccount ? 'rgba(16, 185, 129, 0.18)' : 'rgba(245, 158, 11, 0.16)',
              color: isVerifiedAccount ? '#34d399' : '#fbbf24',
              border: `1px solid ${isVerifiedAccount ? 'rgba(16, 185, 129, 0.45)' : 'rgba(245, 158, 11, 0.45)'}`
            }}
          >
            {isVerifiedAccount ? '✅ Tu Cuenta Real' : '⚡ Modo Interactivo'}
          </span>
        </div>

        {/* Botón Prominente Cambio Junta <-> Vecino */}
        <button
          type="button"
          onClick={() => setActiveRole((r) => (r === 'resident' ? 'board' : 'resident'))}
          style={{
            padding: '0.48rem 0.95rem',
            borderRadius: '999px',
            border: 'none',
            background:
              activeRole === 'resident'
                ? 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)'
                : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#ffffff',
            fontWeight: '900',
            fontSize: 'clamp(0.75rem, 0.7rem + 0.25vw, 0.86rem)',
            cursor: 'pointer',
            boxShadow:
              activeRole === 'resident'
                ? '0 6px 20px rgba(14, 165, 233, 0.35)'
                : '0 6px 20px rgba(16, 185, 129, 0.35)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <span>🔄</span>
          <span>{activeRole === 'resident' ? 'Cambiar a Junta Directiva' : 'Cambiar a Vista Vecino'}</span>
        </button>

        {/* Botones Compactos de Navegación y Login OTP */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onOpenPlanes}
            style={{
              padding: '0.42rem 0.72rem',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(52, 211, 153, 0.38)',
              color: '#6ee7b7',
              fontSize: '0.75rem',
              fontWeight: '800',
              cursor: 'pointer'
            }}
          >
            🎁 Planes y 30 Días Gratis
          </button>
          <button
            type="button"
            onClick={onOpenInfo}
            style={{
              padding: '0.42rem 0.72rem',
              borderRadius: '999px',
              background: 'rgba(30, 41, 59, 0.85)',
              border: '1px solid rgba(148, 163, 184, 0.28)',
              color: '#cbd5e1',
              fontSize: '0.75rem',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            ℹ️ Información
          </button>
          <button
            type="button"
            onClick={() => openOtpModal('login')}
            style={{
              padding: '0.44rem 0.82rem',
              borderRadius: '999px',
              background: isVerifiedAccount ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(56, 189, 248, 0.5)',
              color: '#7dd3fc',
              fontSize: '0.76rem',
              fontWeight: '800',
              cursor: 'pointer'
            }}
          >
            {isVerifiedAccount ? `📲 ${authState.phoneE164}` : '📲 Entrar con Teléfono'}
          </button>
        </div>
      </header>

      {/* TOAST DE NOTIFICACIÓN */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            background: 'linear-gradient(90deg, #0284c7, #10b981)',
            color: '#fff',
            padding: '0.58rem 1rem',
            textAlign: 'center',
            fontWeight: '800',
            fontSize: '0.83rem'
          }}
        >
          {toast}
        </div>
      )}

      {/* CONTENEDOR PRINCIPAL DE LA APP INTERACTIVA EN VIVO */}
      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: '1260px',
          margin: '0 auto',
          padding: 'clamp(0.9rem, 2.5vw, 1.5rem) clamp(0.75rem, 3vw, 1.5rem) 5.5rem'
        }}
      >
        {/* CABECERA DEL CONDOMINIO ACTIVO (DEMO O REAL) */}
        <section
          style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(14, 165, 233, 0.14) 100%)',
            border: `1.5px solid ${condoProfile.isDemo ? 'rgba(251, 191, 36, 0.35)' : 'rgba(16, 185, 129, 0.5)'}`,
            borderRadius: '18px',
            padding: 'clamp(1rem, 2.5vw, 1.35rem)',
            marginBottom: '1.15rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.9rem'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.28rem' }}>
              <DemoOrRealBadge isDemo={condoProfile.isDemo} />
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: '800',
                  padding: '0.18rem 0.55rem',
                  borderRadius: '999px',
                  background: activeRole === 'board' ? 'rgba(14, 165, 233, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                  color: activeRole === 'board' ? '#7dd3fc' : '#6ee7b7',
                  border: `1px solid ${activeRole === 'board' ? 'rgba(56, 189, 248, 0.4)' : 'rgba(52, 211, 153, 0.4)'}`
                }}
              >
                {activeRole === 'board' ? '🏛️ Vista Junta Directiva' : `🏡 Vista Vecino · ${condoProfile.apartmentNumber}`}
              </span>
              <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                {condoProfile.condominiumType} · {condoProfile.unitsCount} unidades
              </span>
            </div>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.22rem, 1rem + 1vw, 1.65rem)', fontWeight: '900', color: '#ffffff' }}>
              {condoProfile.name}
            </h1>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.82rem', color: '#cbd5e1' }}>
              {condoProfile.isDemo
                ? 'Explora y prueba cada botón en vivo. Todo lo etiquetado DEMO se reemplaza automáticamente cuando ingresas tus datos reales.'
                : 'Tu condominio real está activo en IA Condo. Disfruta tus 30 días gratis con Agente IA por WhatsApp y alertas de garita.'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {totalDemoItems > 0 && (
              <button
                type="button"
                onClick={() => setCleanupPrompt({ moduleName: 'all', moduleLabel: 'toda la app' })}
                style={{
                  padding: '0.52rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(251, 191, 36, 0.45)',
                  background: 'rgba(251, 191, 36, 0.12)',
                  color: '#fde68a',
                  fontWeight: '800',
                  fontSize: '0.78rem',
                  cursor: 'pointer'
                }}
              >
                🧹 Limpiar DEMO ({totalDemoItems})
              </button>
            )}
            {ssoLaunchPayload && (
              <a
                href={buildAppSsoUrl(ssoLaunchPayload, activeRole === 'board' ? '/admin/inicio' : '/owner/inicio')}
                style={{
                  padding: '0.55rem 0.95rem',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: '#fff',
                  fontWeight: '900',
                  fontSize: '0.8rem',
                  textDecoration: 'none',
                  boxShadow: '0 6px 18px rgba(16, 185, 129, 0.32)'
                }}
              >
                🚀 Abrir mi App Real (app.iacondo.com)
              </a>
            )}
            {!assistantOpen && (
              <button
                type="button"
                onClick={() => setAssistantOpen(true)}
                style={{
                  padding: '0.55rem 0.95rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(56, 189, 248, 0.5)',
                  background: 'rgba(14, 165, 233, 0.16)',
                  color: '#7dd3fc',
                  fontWeight: '800',
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}
              >
                🤖 Configurar con Sofía IA
              </button>
            )}
          </div>
        </section>

        {/* =================================================================
            VISTA VECINO (RESIDENTE / PROPIETARIO)
            ================================================================= */}
        {activeRole === 'resident' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {/* Fila Superior: Resumen de Cuenta + Tarjeta 30 Días Gratis IA */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '1rem' }}>
              {/* Resumen de cuenta del vecino */}
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(56, 189, 248, 0.28)',
                  borderRadius: '16px',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.85rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#94a3b8' }}>
                      💳 ESTADO DE CUENTA · {condoProfile.apartmentNumber}
                    </span>
                    <DemoOrRealBadge isDemo={condoProfile.isDemo} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.65rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '2.1rem', fontWeight: '900', color: '#ffffff' }}>
                      ${Number(condoProfile.monthlyFeeUSD || 35).toFixed(2)} USD
                    </span>
                    <span style={{ fontSize: '0.82rem', color: '#38bdf8', fontWeight: '700' }}>
                      ≈ Bs. {(Number(condoProfile.monthlyFeeUSD || 35) * BCV_RATE_DEMO).toLocaleString('es-VE', { maximumFractionDigits: 2 })} (Tasa BCV)
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '0.3rem' }}>
                    Recibo mensual estimado · Estado: <strong style={{ color: '#34d399' }}>Al día / En verificación</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setPassModalType('visitor')}
                    style={{
                      flex: '1 1 160px',
                      padding: '0.7rem 0.9rem',
                      borderRadius: '11px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
                      color: '#fff',
                      fontWeight: '900',
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    🎟️ Crear Pase Visitante QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setPassModalType('delivery')}
                    style={{
                      flex: '1 1 160px',
                      padding: '0.7rem 0.9rem',
                      borderRadius: '11px',
                      border: '1px solid rgba(52, 211, 153, 0.5)',
                      background: 'rgba(16, 185, 129, 0.16)',
                      color: '#6ee7b7',
                      fontWeight: '900',
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    🛵 Avisar Delivery a Garita
                  </button>
                </div>
              </div>

              {/* Tarjeta Explicativa 30 Días Gratis IA */}
              <div
                style={{
                  background: 'linear-gradient(145deg, rgba(16, 185, 129, 0.16) 0%, rgba(15, 23, 42, 0.94) 65%)',
                  border: '1.5px solid rgba(52, 211, 153, 0.45)',
                  borderRadius: '16px',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.75rem'
                }}
              >
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.2rem 0.65rem', borderRadius: '999px', background: 'rgba(251, 191, 36, 0.18)', color: '#fde68a', fontSize: '0.7rem', fontWeight: '900', marginBottom: '0.5rem' }}>
                    🎁 30 DÍAS GRATIS DE AGENTE IA POR WHATSAPP
                  </div>
                  <h2 style={{ margin: '0 0 0.4rem 0', fontSize: '1.12rem', fontWeight: '900', color: '#ffffff' }}>
                    Pide pases QR por WhatsApp y recibe alertas al llegar tus visitas
                  </h2>
                  <ul style={{ margin: 0, paddingLeft: '1.1rem', color: '#cbd5e1', fontSize: '0.82rem', lineHeight: 1.55 }}>
                    <li>Escribe al Agente IA: <em>“Viene mi hermano Juan en carro hoy”</em> y él crea y envía el Pase QR.</li>
                    <li>Recibe <strong>alerta instantánea por WhatsApp</strong> cuando tu visita o delivery escanea en garita.</li>
                    <li>Sin tarjeta de crédito · Solo valida tu número de WhatsApp con un código de 6 dígitos.</li>
                  </ul>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => openOtpModal('onboarding')}
                    style={{
                      padding: '0.62rem 1rem',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #10b981, #059669)',
                      color: '#fff',
                      fontWeight: '900',
                      fontSize: '0.82rem',
                      cursor: 'pointer'
                    }}
                  >
                    {isVerifiedAccount ? '✅ 30 Días IA Activos · Ver Vínculos' : '📲 Activar 30 Días Gratis con mi WhatsApp'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveRole('board')}
                    style={{
                      padding: '0.62rem 0.9rem',
                      borderRadius: '10px',
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                      background: 'rgba(14, 165, 233, 0.12)',
                      color: '#7dd3fc',
                      fontWeight: '800',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                  >
                    🔄 Ver Vista Junta Directiva
                  </button>
                </div>
              </div>
            </div>

            {/* Accesos Rápidos + Garita Conectada + Noticias */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1rem' }}>
              {/* Pases Activos (QR + Deliverys) */}
              <div style={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1.15rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: '900', color: '#fff' }}>
                    🎟️ Pases QR y Deliverys ({passes.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPassModalType('visitor')}
                    style={{ background: 'rgba(56, 189, 248, 0.16)', border: '1px solid rgba(56, 189, 248, 0.4)', color: '#7dd3fc', borderRadius: '8px', padding: '0.26rem 0.55rem', fontSize: '0.73rem', fontWeight: '800', cursor: 'pointer' }}
                  >
                    + Nuevo
                  </button>
                </div>
                {passes.length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: '#94a3b8', padding: '1rem 0', textAlign: 'center' }}>
                    Sin pases activos. Crea tu primer Pase QR o Delivery real.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {passes.map((p) => (
                      <div
                        key={p.id}
                        style={{
                          background: 'rgba(6, 13, 24, 0.72)',
                          border: `1px solid ${p.isDemo ? 'rgba(251, 191, 36, 0.25)' : 'rgba(16, 185, 129, 0.45)'}`,
                          borderRadius: '11px',
                          padding: '0.7rem 0.8rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: '800', fontSize: '0.86rem', color: '#fff' }}>
                              {p.type === 'delivery' ? '🛵' : '🎟️'} {p.name}
                            </span>
                            <DemoOrRealBadge isDemo={p.isDemo} small />
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                            {p.docOrCompany} · {p.validity}
                          </div>
                        </div>
                        <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', fontWeight: '900', color: '#38bdf8', background: 'rgba(14, 165, 233, 0.14)', padding: '0.24rem 0.5rem', borderRadius: '7px', flexShrink: 0 }}>
                          {p.code}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Garita Conectada */}
              <div style={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '16px', padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: '900', color: '#fff' }}>
                      🚧 Garita Conectada
                    </h3>
                    <DemoOrRealBadge isDemo={condoProfile.garitaIsDemo} small />
                  </div>
                  <div style={{ background: 'rgba(6, 13, 24, 0.72)', borderRadius: '12px', padding: '0.85rem', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.3rem' }}>
                      <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                      <strong style={{ fontSize: '0.9rem', color: '#fff' }}>{condoProfile.garitaName}</strong>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6ee7b7', fontWeight: '700' }}>
                      📞 WhatsApp Garita: {condoProfile.garitaPhone}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.35rem', lineHeight: 1.45 }}>
                      Vigilancia recibe tus avisos en vivo y puede iniciar sesión en su celular solo validando este teléfono con código OTP de 6 dígitos.
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setGaritaForm({
                      garitaName: condoProfile.garitaIsDemo ? '' : condoProfile.garitaName,
                      garitaPhone: condoProfile.garitaIsDemo ? '' : condoProfile.garitaPhone,
                      type: 'exclusive'
                    });
                    setShowGaritaModal(true);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.62rem 0.9rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(52, 211, 153, 0.45)',
                    background: 'rgba(16, 185, 129, 0.14)',
                    color: '#6ee7b7',
                    fontWeight: '800',
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  🛡️ Vincular Teléfono Real de mi Garita
                </button>
              </div>

              {/* Noticias del Condominio */}
              <div style={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: '900', color: '#fff' }}>
                      📢 Noticias del Condominio
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowNewsModal(true)}
                      style={{ background: 'transparent', border: 'none', color: '#38bdf8', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer' }}
                    >
                      Ver tablón →
                    </button>
                  </div>
                  {news.length === 0 ? (
                    <div style={{ fontSize: '0.82rem', color: '#94a3b8', padding: '1rem 0', textAlign: 'center' }}>
                      No hay comunicados publicados aún.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      {news.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            background: 'rgba(6, 13, 24, 0.72)',
                            borderRadius: '11px',
                            padding: '0.72rem 0.8rem',
                            border: '1px solid rgba(56, 189, 248, 0.2)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', marginBottom: '0.2rem' }}>
                            <strong style={{ fontSize: '0.83rem', color: '#fff' }}>{item.title}</strong>
                            <DemoOrRealBadge isDemo={item.isDemo} small />
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#38bdf8', marginBottom: '0.22rem' }}>{item.date}</div>
                          <p style={{ margin: 0, fontSize: '0.76rem', color: '#cbd5e1', lineHeight: 1.45 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            VISTA JUNTA DIRECTIVA (PANEL ADMINISTRATIVO EN VIVO)
            ================================================================= */}
        {activeRole === 'board' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {/* KPIs Financieros DEMO / REAL */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '0.85rem' }}>
              {[
                {
                  label: 'Gastos del Mes',
                  value: `$${totalExpensesUSD.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  sub: `${expenses.length} soportes registrados`,
                  color: '#38bdf8',
                  isDemo: realExpensesCount === 0
                },
                {
                  label: 'Recaudación / Solvencia',
                  value: `${collectionPct}%`,
                  sub: `${solventCount} de ${residents.length} inmuebles al día`,
                  color: '#34d399',
                  isDemo: realResidentsCount === 0
                },
                {
                  label: 'Cuentas por Cobrar',
                  value: `$${totalDebtUSD.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  sub: `≈ Bs. ${(totalDebtUSD * BCV_RATE_DEMO).toLocaleString('es-VE', { maximumFractionDigits: 0 })} (BCV)`,
                  color: '#fbbf24',
                  isDemo: realResidentsCount === 0
                },
                {
                  label: 'Garita de Vigilancia',
                  value: condoProfile.garitaConnected ? 'Conectada' : 'Sin configurar',
                  sub: condoProfile.garitaPhone,
                  color: '#a78bfa',
                  isDemo: condoProfile.garitaIsDemo
                }
              ].map((kpi, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(15, 23, 42, 0.92)',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                    borderRadius: '14px',
                    padding: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.73rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>{kpi.label}</span>
                    <DemoOrRealBadge isDemo={kpi.isDemo} small />
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '900', color: kpi.color }}>{kpi.value}</div>
                  <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '0.2rem' }}>{kpi.sub}</div>
                </div>
              ))}
            </div>

            {/* Barra de Sub-módulos de Junta + Botón Emitir Recibo (con Bloqueo Protector) */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.6rem',
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                borderRadius: '14px',
                padding: '0.65rem 0.85rem'
              }}
            >
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'overview', label: '📊 Resumen General' },
                  { id: 'residents', label: `👥 Directorio (${residents.length})` },
                  { id: 'expenses', label: `🧾 Gastos y Conciliación IA (${expenses.length})` },
                  { id: 'garita', label: '🛡️ Configuración Garita' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setBoardSubTab(t.id)}
                    style={{
                      padding: '0.45rem 0.78rem',
                      borderRadius: '9px',
                      border: boardSubTab === t.id ? '1px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.2)',
                      background: boardSubTab === t.id ? 'rgba(14, 165, 233, 0.22)' : 'rgba(6, 13, 24, 0.65)',
                      color: boardSubTab === t.id ? '#fff' : '#94a3b8',
                      fontWeight: '800',
                      fontSize: '0.78rem',
                      cursor: 'pointer'
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setShowAddResidentModal(true)}
                  style={{
                    padding: '0.48rem 0.82rem',
                    borderRadius: '9px',
                    border: '1px solid rgba(16, 185, 129, 0.5)',
                    background: 'rgba(16, 185, 129, 0.16)',
                    color: '#6ee7b7',
                    fontWeight: '800',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  + Agregar Vecino Real
                </button>
                <button
                  type="button"
                  onClick={() => setShowReceiptShieldModal(true)}
                  style={{
                    padding: '0.5rem 0.95rem',
                    borderRadius: '9px',
                    border: 'none',
                    background: onlyDemoForBilling
                      ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                      : 'linear-gradient(135deg, #10b981, #059669)',
                    color: '#fff',
                    fontWeight: '900',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 16px rgba(245, 158, 11, 0.28)'
                  }}
                >
                  📤 Emitir Recibo
                </button>
              </div>
            </div>

            {/* CONTENIDO DE LOS SUB-MÓDULOS DE JUNTA */}
            {(boardSubTab === 'overview' || boardSubTab === 'residents') && (
              <div style={{ background: 'rgba(15, 23, 42, 0.92)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1.15rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.85rem' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '900', color: '#fff' }}>
                      👥 Directorio de Vecinos e Inmuebles
                    </h3>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      Control de solvencia, WhatsApp directo y limpieza progresiva de registros DEMO
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {[
                      { id: 'todos', label: 'Todos' },
                      { id: 'solvente', label: '✅ Solventes' },
                      { id: 'moroso', label: '⚠️ Con Saldo' }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setResidentFilter(f.id)}
                        style={{
                          padding: '0.32rem 0.65rem',
                          borderRadius: '999px',
                          border: residentFilter === f.id ? '1px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.2)',
                          background: residentFilter === f.id ? 'rgba(56, 189, 248, 0.18)' : 'transparent',
                          color: residentFilter === f.id ? '#7dd3fc' : '#94a3b8',
                          fontSize: '0.73rem',
                          fontWeight: '800',
                          cursor: 'pointer'
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowAddResidentModal(true)}
                      style={{
                        padding: '0.35rem 0.72rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#10b981',
                        color: '#fff',
                        fontSize: '0.75rem',
                        fontWeight: '900',
                        cursor: 'pointer'
                      }}
                    >
                      + Agregar Vecino Real
                    </button>
                  </div>
                </div>

                {filteredResidents.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8', fontSize: '0.84rem' }}>
                    No hay viviendas en este filtro. Pulsa <strong>+ Agregar Vecino Real</strong> para registrar tu primera unidad.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '0.65rem' }}>
                    {filteredResidents.map((r) => (
                      <div
                        key={r.id}
                        style={{
                          background: 'rgba(6, 13, 24, 0.75)',
                          border: `1px solid ${r.isDemo ? 'rgba(251, 191, 36, 0.22)' : 'rgba(16, 185, 129, 0.45)'}`,
                          borderRadius: '11px',
                          padding: '0.8rem'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                          <strong style={{ color: '#fff', fontSize: '0.9rem' }}>{r.unit}</strong>
                          <DemoOrRealBadge isDemo={r.isDemo} small />
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#e2e8f0', fontWeight: '700' }}>{r.owner}</div>
                        <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.12rem' }}>📞 {r.phone}</div>
                        <div style={{ marginTop: '0.45rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: '800', color: r.balanceUSD > 0 ? '#fbbf24' : '#34d399' }}>
                            {r.balanceUSD > 0 ? `Debe $${r.balanceUSD} USD` : '✅ Solvente ($0)'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(boardSubTab === 'overview' || boardSubTab === 'expenses') && (
              <div style={{ background: 'rgba(15, 23, 42, 0.92)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1.15rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.85rem' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '900', color: '#fff' }}>
                      🧾 Gastos del Mes y Conciliación Bancaria IA
                    </h3>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      La IA lee facturas, extractos bancarios y sugiere automáticamente de qué vivienda es cada pago
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddExpenseModal(true)}
                    style={{
                      padding: '0.4rem 0.78rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                      background: 'rgba(14, 165, 233, 0.16)',
                      color: '#7dd3fc',
                      fontSize: '0.76rem',
                      fontWeight: '800',
                      cursor: 'pointer'
                    }}
                  >
                    + Registrar Gasto Real
                  </button>
                </div>

                {expenses.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8', fontSize: '0.84rem' }}>
                    Sin gastos cargados. Agrega tu primer gasto real para preparar el recibo del mes.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    {expenses.map((exp) => (
                      <div
                        key={exp.id}
                        style={{
                          background: 'rgba(6, 13, 24, 0.75)',
                          border: `1px solid ${exp.isDemo ? 'rgba(251, 191, 36, 0.22)' : 'rgba(56, 189, 248, 0.42)'}`,
                          borderRadius: '11px',
                          padding: '0.75rem 0.9rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.5rem'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <strong style={{ color: '#fff', fontSize: '0.88rem' }}>{exp.concept}</strong>
                            <DemoOrRealBadge isDemo={exp.isDemo} small />
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#7dd3fc', marginTop: '0.15rem' }}>
                            🤖 {exp.aiMatch} · {exp.category} ({exp.date})
                          </div>
                        </div>
                        <div style={{ fontWeight: '900', fontSize: '0.98rem', color: '#fff' }}>
                          ${Number(exp.amountUSD).toFixed(2)} USD
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(boardSubTab === 'overview' || boardSubTab === 'garita') && (
              <div
                style={{
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 42, 0.94) 100%)',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                  borderRadius: '16px',
                  padding: '1.15rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.9rem'
                }}
              >
                <div style={{ maxWidth: '640px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.3rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '900', color: '#fff' }}>
                      🛡️ Configuración de Garita y Vigilancia
                    </h3>
                    <DemoOrRealBadge isDemo={condoProfile.garitaIsDemo} small />
                  </div>
                  <p style={{ margin: '0 0 0.35rem 0', fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                    <strong>{condoProfile.garitaName}</strong> · WhatsApp vinculado: <strong style={{ color: '#6ee7b7' }}>{condoProfile.garitaPhone}</strong>.
                    Al registrar el número real de la garita (exclusiva o compartida de la calle), los vigilantes entran sin contraseñas usando su propio código OTP de 6 dígitos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGaritaForm({
                      garitaName: condoProfile.garitaIsDemo ? '' : condoProfile.garitaName,
                      garitaPhone: condoProfile.garitaIsDemo ? '' : condoProfile.garitaPhone,
                      type: 'exclusive'
                    });
                    setShowGaritaModal(true);
                  }}
                  style={{
                    padding: '0.68rem 1.05rem',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: '#fff',
                    fontWeight: '900',
                    fontSize: '0.82rem',
                    cursor: 'pointer'
                  }}
                >
                  + Configurar Teléfono de Garita
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* PIE DE PÁGINA FISCAL OBLIGATORIO */}
      <footer
        style={{
          background: '#030712',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '1.6rem 4% 2rem',
          textAlign: 'center',
          color: '#94a3b8'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.45rem', marginBottom: '0.6rem', fontWeight: '900', color: '#fff' }}>
          <img src="/logo-iacondo.png" alt="Logo IA Condo" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
          <span>IACONDO<span style={{ color: '#0ea5e9' }}>.COM</span></span>
        </div>
        <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.84rem', color: '#e2e8f0', fontWeight: '600' }}>
          © {new Date().getFullYear()} SOLUCIONES DIGITALES CREAPPTIVAS C.A. — Todos los derechos reservados.
        </p>
        <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.78rem', color: '#94a3b8' }}>
          RIF: <strong style={{ color: '#cbd5e1' }}>J508901061</strong>
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.1rem', flexWrap: 'wrap', fontSize: '0.8rem' }}>
          <button type="button" onClick={onOpenPlanes} style={{ background: 'none', border: 'none', color: '#6ee7b7', fontWeight: '700', cursor: 'pointer' }}>
            Planes y 30 Días Gratis
          </button>
          <button type="button" onClick={onOpenInfo} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            Información Corporativa
          </button>
          <a href="mailto:hola@iacondo.com" style={{ color: '#94a3b8', textDecoration: 'none' }}>hola@iacondo.com</a>
          <a href="https://wa.me/584222537239" target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: '700' }}>
            WhatsApp Sofía IA
          </a>
        </div>
      </footer>

      {/* =================================================================
          ASISTENTE IA DE IMPLEMENTACIÓN PROGRESIVA (BOTÓN FLOTANTE + PANEL)
          ================================================================= */}
      {!assistantOpen ? (
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          aria-label="Abrir Asistente IA Sofía de implementación progresiva"
          style={{
            position: 'fixed',
            bottom: 'max(16px, env(safe-area-inset-bottom, 0px))',
            right: '16px',
            zIndex: 9000,
            background: 'linear-gradient(135deg, #0ea5e9 0%, #10b981 100%)',
            color: '#fff',
            border: '1.5px solid rgba(255, 255, 255, 0.35)',
            borderRadius: '999px',
            padding: '0.72rem 1.15rem',
            fontWeight: '900',
            fontSize: '0.85rem',
            cursor: 'pointer',
            boxShadow: '0 12px 32px rgba(14, 165, 233, 0.45)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <span>🤖</span>
          <span>Sofía IA · Activar mi Cuenta</span>
        </button>
      ) : (
        <aside
          aria-label="Asistente IA de Implementación Progresiva"
          style={{
            position: 'fixed',
            bottom: 'max(12px, env(safe-area-inset-bottom, 0px))',
            right: '12px',
            zIndex: 9000,
            width: 'min(390px, calc(100vw - 24px))',
            maxHeight: 'min(590px, calc(100dvh - 82px))',
            background: '#0b1324',
            border: '1.5px solid rgba(56, 189, 248, 0.5)',
            borderRadius: '18px',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Header del Asistente */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.25), rgba(16, 185, 129, 0.22))',
              borderBottom: '1px solid rgba(56, 189, 248, 0.25)',
              padding: '0.75rem 0.95rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.35rem' }}>🤖</span>
              <div>
                <div style={{ fontWeight: '900', fontSize: '0.88rem', color: '#fff' }}>Sofía IA · Guía en Vivo</div>
                <div style={{ fontSize: '0.7rem', color: '#6ee7b7', fontWeight: '700' }}>
                  ● Activación real + 30 días gratis IA
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAssistantOpen(false)}
              title="Minimizar asistente"
              style={{
                background: 'rgba(15, 23, 42, 0.7)',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                color: '#cbd5e1',
                borderRadius: '8px',
                padding: '0.25rem 0.55rem',
                fontWeight: '800',
                cursor: 'pointer',
                fontSize: '0.78rem'
              }}
            >
              —
            </button>
          </div>

          {/* Historial Conversacional */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {assistantMessages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '90%',
                  padding: '0.62rem 0.8rem',
                  borderRadius: msg.sender === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  background: msg.sender === 'user' ? 'linear-gradient(135deg, #0ea5e9, #2563eb)' : 'rgba(30, 41, 59, 0.92)',
                  border: msg.sender === 'user' ? 'none' : '1px solid rgba(56, 189, 248, 0.25)',
                  color: '#f8fafc',
                  fontSize: '0.8rem',
                  lineHeight: 1.45
                }}
              >
                {msg.text}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Controles Progresivos por Paso */}
          <div style={{ borderTop: '1px solid rgba(148, 163, 184, 0.2)', padding: '0.78rem', background: 'rgba(6, 13, 24, 0.92)' }}>
            {assistantStep === 'name_role' && (
              <form onSubmit={handleAssistantNameRoleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.35rem' }}>
                  {[
                    { id: 'resident', label: '🏡 Vecino' },
                    { id: 'board', label: '🏛️ Junta' },
                    { id: 'garita', label: '🛡️ Garita' }
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setOnboardingDraft((p) => ({ ...p, roleIntent: r.id }))}
                      style={{
                        padding: '0.4rem 0.3rem',
                        borderRadius: '8px',
                        border: onboardingDraft.roleIntent === r.id ? '1.5px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.25)',
                        background: onboardingDraft.roleIntent === r.id ? 'rgba(14, 165, 233, 0.2)' : '#0f172a',
                        color: '#fff',
                        fontSize: '0.74rem',
                        fontWeight: '800',
                        cursor: 'pointer'
                      }}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type="text"
                    required
                    placeholder="Tu nombre y apellido..."
                    value={onboardingDraft.fullName}
                    onChange={(e) => setOnboardingDraft((p) => ({ ...p, fullName: e.target.value }))}
                    style={{ flex: 1, padding: '0.58rem 0.72rem', borderRadius: '9px', border: '1px solid rgba(56, 189, 248, 0.35)', background: '#0f172a', color: '#fff', fontSize: '0.82rem' }}
                  />
                  <button
                    type="submit"
                    style={{ padding: '0.58rem 0.9rem', borderRadius: '9px', border: 'none', background: '#10b981', color: '#fff', fontWeight: '900', fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    Seguir →
                  </button>
                </div>
              </form>
            )}

            {assistantStep === 'phone' && (
              <form onSubmit={handleAssistantRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ fontSize: '0.72rem', color: '#7dd3fc', fontWeight: '700' }}>
                  Paso 2/4 · Tu WhatsApp (te enviaremos código de 6 dígitos)
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    placeholder="+58 414-1234567"
                    value={onboardingDraft.phone}
                    onChange={(e) => setOnboardingDraft((p) => ({ ...p, phone: e.target.value }))}
                    style={{ flex: 1, padding: '0.58rem 0.72rem', borderRadius: '9px', border: '1px solid rgba(56, 189, 248, 0.45)', background: '#0f172a', color: '#fff', fontSize: '0.84rem' }}
                  />
                  <button
                    type="submit"
                    disabled={assistantBusy}
                    style={{ padding: '0.58rem 0.85rem', borderRadius: '9px', border: 'none', background: '#0ea5e9', color: '#fff', fontWeight: '900', fontSize: '0.78rem', cursor: 'pointer' }}
                  >
                    {assistantBusy ? '⏳...' : 'Enviar OTP'}
                  </button>
                </div>
              </form>
            )}

            {assistantStep === 'otp' && (
              <form onSubmit={handleAssistantVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: '#6ee7b7', fontWeight: '700' }}>
                    Paso 2/4 · Pega tu código OTP de 6 dígitos
                  </span>
                  <button
                    type="button"
                    onClick={() => setAssistantStep('phone')}
                    style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.7rem', cursor: 'pointer' }}
                  >
                    Cambiar número
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="000000"
                    value={assistantInput}
                    onChange={(e) => setAssistantInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    style={{ flex: 1, padding: '0.58rem 0.72rem', borderRadius: '9px', border: '1.5px solid #10b981', background: '#0f172a', color: '#fff', fontSize: '1rem', fontWeight: '900', letterSpacing: '0.28em', textAlign: 'center' }}
                  />
                  <button
                    type="submit"
                    disabled={assistantBusy}
                    style={{ padding: '0.58rem 0.9rem', borderRadius: '9px', border: 'none', background: '#10b981', color: '#fff', fontWeight: '900', fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    {assistantBusy ? '⏳...' : 'Verificar'}
                  </button>
                </div>
              </form>
            )}

            {assistantStep === 'existing_links' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ maxHeight: '115px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {(authState?.links?.condominiums || []).map((c, i) => (
                    <div key={`c_${i}`} style={{ fontSize: '0.76rem', padding: '0.42rem 0.6rem', borderRadius: '8px', background: 'rgba(14, 165, 233, 0.14)', border: '1px solid rgba(56, 189, 248, 0.35)', color: '#e2e8f0' }}>
                      🏢 <strong>{c.name || c.condominiumName || 'Condominio'}</strong> {c.role ? `(${c.role})` : ''}
                    </div>
                  ))}
                  {(authState?.links?.garitas || []).map((g, i) => (
                    <div key={`g_${i}`} style={{ fontSize: '0.76rem', padding: '0.42rem 0.6rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(52, 211, 153, 0.35)', color: '#e2e8f0' }}>
                      🛡️ <strong>{g.name || 'Garita'}</strong>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <a
                    href={buildAppSsoUrl(ssoLaunchPayload, '/')}
                    style={{ flex: 1, textAlign: 'center', padding: '0.55rem', borderRadius: '9px', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontWeight: '900', fontSize: '0.78rem', textDecoration: 'none' }}
                  >
                    🚀 Abrir mi App Real
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      pushSofia('¡Perfecto! Indícame los datos del condominio o calle cerrada que quieres crear ahora:');
                      setAssistantStep('condo_details');
                    }}
                    style={{ padding: '0.55rem 0.72rem', borderRadius: '9px', border: '1px solid rgba(56, 189, 248, 0.4)', background: 'rgba(14, 165, 233, 0.15)', color: '#7dd3fc', fontWeight: '800', fontSize: '0.76rem', cursor: 'pointer' }}
                  >
                    + Crear otro
                  </button>
                </div>
              </div>
            )}

            {assistantStep === 'condo_details' && (
              <form onSubmit={handleAssistantProgressiveSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.42rem' }}>
                <div style={{ fontSize: '0.72rem', color: '#fde68a', fontWeight: '800' }}>
                  Paso 3/4 · Datos reales de tu Condominio y Garita
                </div>
                <input
                  type="text"
                  required
                  placeholder="Nombre del Conjunto / Edificio / Calle Cerrada *"
                  value={onboardingDraft.condominiumName}
                  onChange={(e) => setOnboardingDraft((p) => ({ ...p, condominiumName: e.target.value }))}
                  style={{ width: '100%', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.4)', background: '#0f172a', color: '#fff', fontSize: '0.8rem' }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem' }}>
                  <input
                    type="text"
                    placeholder="Tu Casa / Apto (ej. 4-B)"
                    value={onboardingDraft.apartmentNumber}
                    onChange={(e) => setOnboardingDraft((p) => ({ ...p, apartmentNumber: e.target.value }))}
                    style={{ width: '100%', padding: '0.48rem 0.6rem', borderRadius: '8px', border: '1px solid rgba(148, 163, 184, 0.28)', background: '#0f172a', color: '#fff', fontSize: '0.78rem' }}
                  />
                  <input
                    type="number"
                    min="2"
                    max="1000"
                    placeholder="N° unidades"
                    value={onboardingDraft.unitsCount}
                    onChange={(e) => setOnboardingDraft((p) => ({ ...p, unitsCount: e.target.value }))}
                    style={{ width: '100%', padding: '0.48rem 0.6rem', borderRadius: '8px', border: '1px solid rgba(148, 163, 184, 0.28)', background: '#0f172a', color: '#fff', fontSize: '0.78rem' }}
                  />
                </div>
                <input
                  type="tel"
                  placeholder="WhatsApp de la Garita (Opcional, ej. +58 412...)"
                  value={onboardingDraft.garitaPhone}
                  onChange={(e) => setOnboardingDraft((p) => ({ ...p, garitaPhone: e.target.value }))}
                  style={{ width: '100%', padding: '0.48rem 0.65rem', borderRadius: '8px', border: '1px solid rgba(52, 211, 153, 0.4)', background: '#0f172a', color: '#fff', fontSize: '0.78rem' }}
                />
                <button
                  type="submit"
                  disabled={assistantBusy}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: '9px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: '#fff',
                    fontWeight: '900',
                    fontSize: '0.82rem',
                    cursor: 'pointer'
                  }}
                >
                  {assistantBusy ? '⏳ Guardando en IA Condo...' : '🚀 Guardar mi Condominio Real'}
                </button>
              </form>
            )}

            {assistantStep === 'done' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <a
                  href={buildAppSsoUrl(ssoLaunchPayload, activeRole === 'board' ? '/admin/inicio' : '/owner/inicio')}
                  style={{
                    width: '100%',
                    textAlign: 'center',
                    padding: '0.62rem',
                    borderRadius: '9px',
                    background: 'linear-gradient(135deg, #0ea5e9, #10b981)',
                    color: '#fff',
                    fontWeight: '900',
                    fontSize: '0.82rem',
                    textDecoration: 'none'
                  }}
                >
                  🚀 Ir a mi App Completa (app.iacondo.com)
                </a>
                <button
                  type="button"
                  onClick={() => setAssistantOpen(false)}
                  style={{
                    width: '100%',
                    padding: '0.45rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.25)',
                    background: 'transparent',
                    color: '#94a3b8',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Seguir explorando aquí
                </button>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* =================================================================
          MODAL: CREAR PASE VISITANTE QR / AVISAR DELIVERY
          ================================================================= */}
      {passModalType && (
        <ModalBackdrop onClose={() => setPassModalType(null)}>
          <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.12rem', fontWeight: '900', color: '#fff' }}>
            {passModalType === 'delivery' ? '🛵 Avisar Delivery a Garita' : '🎟️ Crear Pase Visitante QR'}
          </h3>
          <p style={{ margin: '0 0 1rem 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            {passModalType === 'delivery'
              ? `Se notifica de inmediato a ${condoProfile.garitaName} con vigencia de 2 horas.`
              : `Genera un código QR instantáneo y notifica a ${condoProfile.garitaName}.`}
          </p>
          <form onSubmit={handleCreatePass} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={labelStyle}>
                {passModalType === 'delivery' ? 'Empresa o Repartidor *' : 'Nombre y Apellido del Invitado *'}
              </label>
              <input
                type="text"
                required
                placeholder={passModalType === 'delivery' ? 'Ej. Farmatodo, PedidosYa, MRW' : 'Ej. Juan Carlos Medina'}
                value={passForm.name}
                onChange={(e) => setPassForm((p) => ({ ...p, name: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>
                {passModalType === 'delivery' ? 'Detalle / Nota para Vigilancia' : 'Cédula / Placa / Modo de Ingreso'}
              </label>
              <input
                type="text"
                placeholder={passModalType === 'delivery' ? 'Ej. Motorizado trae paquete pagado' : 'Ej. V-20.111.222 · Carro Placa AB123CD'}
                value={passForm.docOrCompany}
                onChange={(e) => setPassForm((p) => ({ ...p, docOrCompany: e.target.value }))}
                style={inputStyle}
              />
            </div>
            {passModalType === 'visitor' && (
              <div>
                <label style={labelStyle}>Vigencia del Pase</label>
                <select
                  value={passForm.validity}
                  onChange={(e) => setPassForm((p) => ({ ...p, validity: e.target.value }))}
                  style={inputStyle}
                >
                  <option value="Hoy (24 horas)">Solo por hoy (24 horas)</option>
                  <option value="Fin de semana (48 horas)">Fin de semana (48 horas)</option>
                  <option value="Por unas horas (6 horas)">Visita corta (6 horas)</option>
                </select>
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.55rem', justifyContent: 'flex-end', marginTop: '0.3rem' }}>
              <button type="button" onClick={() => setPassModalType(null)} style={secondaryBtnStyle}>Cancelar</button>
              <button type="submit" style={primaryBtnStyle}>
                {passModalType === 'delivery' ? '🛵 Enviar Aviso a Garita' : '🎟️ Generar Pase QR'}
              </button>
            </div>
          </form>
        </ModalBackdrop>
      )}

      {/* =================================================================
          MODAL: AGREGAR VECINO REAL
          ================================================================= */}
      {showAddResidentModal && (
        <ModalBackdrop onClose={() => setShowAddResidentModal(false)}>
          <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.12rem', fontWeight: '900', color: '#fff' }}>
            ➕ Agregar Vecino Real al Directorio
          </h3>
          <p style={{ margin: '0 0 1rem 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Al agregar tu primer vecino real podrás decidir si limpias los registros DEMO de esta sección o de toda la app.
          </p>
          <form onSubmit={handleAddRealResident} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <div>
                <label style={labelStyle}>Inmueble / Casa / Apto *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Apto 6-A o Casa 14"
                  value={residentForm.unit}
                  onChange={(e) => setResidentForm((p) => ({ ...p, unit: e.target.value }))}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Saldo Inicial ($ USD)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={residentForm.balanceUSD}
                  onChange={(e) => setResidentForm((p) => ({ ...p, balanceUSD: e.target.value }))}
                  style={inputStyle}
                />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Nombre del Propietario / Residente *</label>
              <input
                type="text"
                required
                placeholder="Ej. Dra. Patricia Herrera"
                value={residentForm.owner}
                onChange={(e) => setResidentForm((p) => ({ ...p, owner: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>WhatsApp del Vecino</label>
              <input
                type="tel"
                placeholder="+58 414-0000000"
                value={residentForm.phone}
                onChange={(e) => setResidentForm((p) => ({ ...p, phone: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.55rem', justifyContent: 'flex-end', marginTop: '0.3rem' }}>
              <button type="button" onClick={() => setShowAddResidentModal(false)} style={secondaryBtnStyle}>Cancelar</button>
              <button type="submit" style={primaryBtnStyle}>✅ Guardar Vecino Real</button>
            </div>
          </form>
        </ModalBackdrop>
      )}

      {/* =================================================================
          MODAL: REGISTRAR GASTO REAL
          ================================================================= */}
      {showAddExpenseModal && (
        <ModalBackdrop onClose={() => setShowAddExpenseModal(false)}>
          <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.12rem', fontWeight: '900', color: '#fff' }}>
            🧾 Registrar Gasto Real del Condominio
          </h3>
          <form onSubmit={handleAddRealExpense} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
            <div>
              <label style={labelStyle}>Concepto del Gasto *</label>
              <input
                type="text"
                required
                placeholder="Ej. Reparación motor de portón eléctrico"
                value={expenseForm.concept}
                onChange={(e) => setExpenseForm((p) => ({ ...p, concept: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <div>
                <label style={labelStyle}>Categoría</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, category: e.target.value }))}
                  style={inputStyle}
                >
                  <option value="Mantenimiento">Mantenimiento</option>
                  <option value="Seguridad">Seguridad / Vigilancia</option>
                  <option value="Servicios">Servicios Públicos</option>
                  <option value="Operación">Limpieza / Operación</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Monto ($ USD) *</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="Ej. 120.00"
                  value={expenseForm.amountUSD}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, amountUSD: e.target.value }))}
                  style={inputStyle}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.55rem', justifyContent: 'flex-end', marginTop: '0.3rem' }}>
              <button type="button" onClick={() => setShowAddExpenseModal(false)} style={secondaryBtnStyle}>Cancelar</button>
              <button type="submit" style={primaryBtnStyle}>💾 Registrar Gasto Real</button>
            </div>
          </form>
        </ModalBackdrop>
      )}

      {/* =================================================================
          MODAL: CONFIGURAR TELÉFONO DE GARITA
          ================================================================= */}
      {showGaritaModal && (
        <ModalBackdrop onClose={() => setShowGaritaModal(false)}>
          <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.12rem', fontWeight: '900', color: '#fff' }}>
            🛡️ Configurar Teléfono Real de Garita
          </h3>
          <p style={{ margin: '0 0 1rem 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Al vincular el número de WhatsApp de la caseta, los vigilantes podrán entrar a su pantalla de Garita con un código OTP de 6 dígitos y recibir pases QR al instante.
          </p>
          <form onSubmit={handleSaveGaritaConfig} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={labelStyle}>Nombre de la Garita</label>
              <input
                type="text"
                placeholder="Ej. Garita Principal Calle 8"
                value={garitaForm.garitaName}
                onChange={(e) => setGaritaForm((p) => ({ ...p, garitaName: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>WhatsApp de la Garita *</label>
              <input
                type="tel"
                required
                placeholder="+58 412-0000000"
                value={garitaForm.garitaPhone}
                onChange={(e) => setGaritaForm((p) => ({ ...p, garitaPhone: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.55rem', justifyContent: 'flex-end', marginTop: '0.3rem' }}>
              <button type="button" onClick={() => setShowGaritaModal(false)} style={secondaryBtnStyle}>Cancelar</button>
              <button type="submit" style={primaryBtnStyle}>🛡️ Guardar y Vincular Garita</button>
            </div>
          </form>
        </ModalBackdrop>
      )}

      {/* =================================================================
          MODAL: BLOQUEO PROTECTOR AL EMITIR RECIBO (DEMO vs REAL)
          ================================================================= */}
      {showReceiptShieldModal && (
        <ModalBackdrop onClose={() => setShowReceiptShieldModal(false)}>
          {onlyDemoForBilling ? (
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.28rem 0.72rem', borderRadius: '999px', background: 'rgba(245, 158, 11, 0.2)', color: '#fde68a', border: '1px solid rgba(245, 158, 11, 0.5)', fontSize: '0.74rem', fontWeight: '900', marginBottom: '0.75rem' }}>
                🛡️ BLOQUEO PROTECTOR ACTIVO
              </div>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.18rem', fontWeight: '900', color: '#fff' }}>
                Los datos DEMO nunca se emiten ni se envían a vecinos reales
              </h3>
              <p style={{ margin: '0 0 1rem 0', fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                IA Condo protege tu comunidad automáticamente: mientras tu condominio, vecinos o gastos estén marcados como <strong style={{ color: '#fde68a' }}>DEMO</strong>, la emisión y notificación masiva de recibos permanece bloqueada para evitar envíos por error.
              </p>
              <div style={{ background: 'rgba(14, 165, 233, 0.12)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '12px', padding: '0.85rem', marginBottom: '1rem', fontSize: '0.82rem', color: '#e2e8f0' }}>
                ✅ Para desbloquear la emisión real: configura tu condominio con Sofía IA y agrega al menos un vecino o gasto real.
              </div>
              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowReceiptShieldModal(false);
                    setShowAddResidentModal(true);
                  }}
                  style={secondaryBtnStyle}
                >
                  + Agregar Vecino Real
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReceiptShieldModal(false);
                    setAssistantOpen(true);
                  }}
                  style={primaryBtnStyle}
                >
                  🤖 Activar mi Condominio con Sofía IA
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.28rem 0.72rem', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', border: '1px solid rgba(16, 185, 129, 0.5)', fontSize: '0.74rem', fontWeight: '900', marginBottom: '0.75rem' }}>
                ✅ RECIBO REAL VALIDADO
              </div>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.18rem', fontWeight: '900', color: '#fff' }}>
                Recibo listo para emitir en {condoProfile.name}
              </h3>
              <p style={{ margin: '0 0 1rem 0', fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                Ya cuentas con datos reales cargados ({realResidentsCount} vecino(s) real(es) y {realExpensesCount} gasto(s) real(es)). Total de gastos reales: <strong>${expenses.filter((e) => !e.isDemo).reduce((a, b) => a + Number(b.amountUSD || 0), 0).toFixed(2)} USD</strong>.
              </p>
              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowReceiptShieldModal(false)} style={secondaryBtnStyle}>Cerrar</button>
                <a
                  href={buildAppSsoUrl(ssoLaunchPayload, '/admin/recibos')}
                  style={{ ...primaryBtnStyle, textDecoration: 'none', display: 'inline-block' }}
                >
                  🚀 Emitir desde app.iacondo.com
                </a>
              </div>
            </div>
          )}
        </ModalBackdrop>
      )}

      {/* =================================================================
          MODAL: LIMPIEZA PROGRESIVA DEMO -> REAL
          ================================================================= */}
      {cleanupPrompt && (
        <ModalBackdrop onClose={() => setCleanupPrompt(null)}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.25rem 0.65rem', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.18)', color: '#6ee7b7', fontSize: '0.72rem', fontWeight: '900', marginBottom: '0.6rem' }}>
            ✨ TRANSICIÓN DEMO → DATOS REALES
          </div>
          <h3 style={{ margin: '0 0 0.45rem 0', fontSize: '1.15rem', fontWeight: '900', color: '#fff' }}>
            ¡Ya agregaste datos reales en {cleanupPrompt.moduleLabel}!
          </h3>
          <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.55 }}>
            ¿Quieres eliminar los datos <strong>DEMO</strong> de esta sección, eliminar <strong>TODOS</strong> los datos DEMO, o mantenerlos mientras practicas?
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {cleanupPrompt.moduleName !== 'all' && (
              <button
                type="button"
                disabled={cleanupLoading}
                onClick={() => handleClearDemoData('module', cleanupPrompt.moduleName)}
                style={{
                  width: '100%',
                  padding: '0.72rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(56, 189, 248, 0.5)',
                  background: 'rgba(14, 165, 233, 0.18)',
                  color: '#fff',
                  fontWeight: '800',
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                🧹 Eliminar solo los datos DEMO de {cleanupPrompt.moduleLabel}
              </button>
            )}
            <button
              type="button"
              disabled={cleanupLoading}
              onClick={() => handleClearDemoData('all')}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff',
                fontWeight: '900',
                fontSize: '0.85rem',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              ✨ Eliminar TODOS los datos DEMO y trabajar solo con datos reales
            </button>
            <button
              type="button"
              disabled={cleanupLoading}
              onClick={() => {
                setCleanupDismissed(true);
                setCleanupPrompt(null);
              }}
              style={{
                width: '100%',
                padding: '0.68rem 1rem',
                borderRadius: '10px',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                background: 'transparent',
                color: '#cbd5e1',
                fontWeight: '700',
                fontSize: '0.82rem',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              👁️ Mantener los datos DEMO mientras practico
            </button>
          </div>
        </ModalBackdrop>
      )}

      {/* =================================================================
          MODAL: TABLÓN DE NOTICIAS
          ================================================================= */}
      {showNewsModal && (
        <ModalBackdrop onClose={() => setShowNewsModal(false)}>
          <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1.15rem', fontWeight: '900', color: '#fff' }}>
            📢 Tablón de Noticias — {condoProfile.name}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem' }}>
            {news.map((n) => (
              <div key={n.id} style={{ background: 'rgba(6, 13, 24, 0.8)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: '11px', padding: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                  <strong style={{ color: '#fff', fontSize: '0.9rem' }}>{n.title}</strong>
                  <DemoOrRealBadge isDemo={n.isDemo} small />
                </div>
                <div style={{ fontSize: '0.73rem', color: '#38bdf8', margin: '0.2rem 0' }}>{n.date}</div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.5 }}>{n.body}</p>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setShowNewsModal(false)} style={primaryBtnStyle}>Cerrar</button>
          </div>
        </ModalBackdrop>
      )}

      {/* =================================================================
          MODAL: ENTRAR CON TELÉFONO + CÓDIGO OTP 6 DÍGITOS
          ================================================================= */}
      {showOtpLoginModal && (
        <ModalBackdrop onClose={() => setShowOtpLoginModal(false)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: '900', color: '#38bdf8', letterSpacing: '0.4px' }}>
                📲 ACCESO SIN CONTRASEÑA · WHATSAPP OTP
              </span>
              <h3 style={{ margin: '0.18rem 0 0 0', fontSize: '1.18rem', fontWeight: '900', color: '#fff' }}>
                Entrar a IA Condo con tu Teléfono
              </h3>
            </div>
          </div>

          {otpModalError && (
            <div style={{ padding: '0.68rem 0.85rem', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.16)', border: '1px solid rgba(239, 68, 68, 0.45)', color: '#fca5a5', fontSize: '0.8rem', marginBottom: '0.8rem' }}>
              ⚠️ {otpModalError}
            </div>
          )}

          {otpModalInfo && (
            <div style={{ padding: '0.68rem 0.85rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#6ee7b7', fontSize: '0.8rem', marginBottom: '0.8rem' }}>
              ✅ {otpModalInfo}
            </div>
          )}

          {otpModalStep === 'phone' && (
            <form onSubmit={handleOtpModalRequest} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div>
                <label style={labelStyle}>¿Cómo deseas ingresar?</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                  {[
                    { id: 'login', label: '🏡 Vecino / Junta' },
                    { id: 'garita', label: '🛡️ Garita' },
                    { id: 'onboarding', label: '✨ Cuenta Nueva' }
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setOtpModalPurpose(p.id)}
                      style={{
                        padding: '0.5rem 0.4rem',
                        borderRadius: '9px',
                        border: otpModalPurpose === p.id ? '1.5px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.28)',
                        background: otpModalPurpose === p.id ? 'rgba(14, 165, 233, 0.2)' : '#0b1120',
                        color: '#fff',
                        fontSize: '0.76rem',
                        fontWeight: '800',
                        cursor: 'pointer'
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={labelStyle}>Número de WhatsApp *</label>
                <input
                  type="tel"
                  inputMode="tel"
                  required
                  placeholder="Ej. +58 414-1234567"
                  value={otpModalPhone}
                  onChange={(e) => setOtpModalPhone(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Tu Nombre (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ej. María González"
                  value={otpModalName}
                  onChange={(e) => setOtpModalName(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <button type="submit" disabled={otpModalLoading} style={{ ...primaryBtnStyle, width: '100%', padding: '0.8rem' }}>
                {otpModalLoading ? '⏳ Enviando código por WhatsApp...' : '📲 Enviar Código de 6 Dígitos por WhatsApp'}
              </button>
            </form>
          )}

          {otpModalStep === 'code' && (
            <form onSubmit={handleOtpModalVerify} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div>
                <label style={labelStyle}>Código OTP de 6 dígitos recibido en tu WhatsApp *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  autoFocus
                  placeholder="000000"
                  value={otpModalCode}
                  onChange={(e) => setOtpModalCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  style={{ ...inputStyle, textAlign: 'center', fontSize: '1.45rem', fontWeight: '900', letterSpacing: '0.35em' }}
                />
              </div>
              <button type="submit" disabled={otpModalLoading} style={{ ...primaryBtnStyle, width: '100%', padding: '0.8rem' }}>
                {otpModalLoading ? '⏳ Verificando...' : '✅ Verificar y Ver mis Vínculos'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpModalStep('phone');
                  setOtpModalError('');
                }}
                style={{ ...secondaryBtnStyle, width: '100%' }}
              >
                ← Cambiar número o reenviar código
              </button>
            </form>
          )}

          {otpModalStep === 'links' && authState && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', padding: '0.85rem' }}>
                <div style={{ fontSize: '0.86rem', fontWeight: '900', color: '#6ee7b7' }}>
                  ✅ Identidad verificada: {authState.phoneE164}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
                  {authState.identity?.fullName ? `Titular: ${authState.identity.fullName} · ` : ''}
                  Vínculos detectados automáticamente para tu teléfono:
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '230px', overflowY: 'auto' }}>
                {(authState.links?.condominiums || []).map((c, idx) => (
                  <div key={`mc_${idx}`} style={{ background: '#0b1120', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '10px', padding: '0.7rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: '800', color: '#fff', fontSize: '0.88rem' }}>🏢 {c.name || c.condominiumName || 'Condominio'}</div>
                      <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                        {c.role || 'Miembro'} {c.apartmentNumber ? `· ${c.apartmentNumber}` : ''}
                      </div>
                    </div>
                    <a
                      href={buildAppSsoUrl(ssoLaunchPayload, '/')}
                      style={{ padding: '0.4rem 0.7rem', borderRadius: '8px', background: '#0ea5e9', color: '#fff', fontWeight: '800', fontSize: '0.75rem', textDecoration: 'none' }}
                    >
                      Entrar →
                    </a>
                  </div>
                ))}

                {(authState.links?.garitas || []).map((g, idx) => (
                  <div key={`mg_${idx}`} style={{ background: '#0b1120', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '10px', padding: '0.7rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: '800', color: '#fff', fontSize: '0.88rem' }}>🛡️ {g.name || 'Garita Vinculada'}</div>
                      <div style={{ fontSize: '0.74rem', color: '#6ee7b7' }}>Acceso directo de Vigilancia</div>
                    </div>
                    <a
                      href={buildAppSsoUrl(ssoLaunchPayload, '/garita')}
                      style={{ padding: '0.4rem 0.7rem', borderRadius: '8px', background: '#10b981', color: '#fff', fontWeight: '800', fontSize: '0.75rem', textDecoration: 'none' }}
                    >
                      Abrir Garita →
                    </a>
                  </div>
                ))}

                {(authState.links?.visitorPasses || []).map((vp, idx) => (
                  <div key={`mv_${idx}`} style={{ background: '#0b1120', border: '1px solid rgba(168, 85, 247, 0.35)', borderRadius: '10px', padding: '0.65rem 0.85rem' }}>
                    <div style={{ fontWeight: '800', color: '#e9d5ff', fontSize: '0.84rem' }}>🎟️ Pase de Visita: {vp.visitorName || vp.name || 'Invitación activa'}</div>
                  </div>
                ))}

                {(authState.links?.deliveries || []).map((dl, idx) => (
                  <div key={`md_${idx}`} style={{ background: '#0b1120', border: '1px solid rgba(251, 191, 36, 0.35)', borderRadius: '10px', padding: '0.65rem 0.85rem' }}>
                    <div style={{ fontWeight: '800', color: '#fde68a', fontSize: '0.84rem' }}>🛵 Delivery: {dl.company || dl.name || 'Entrega en curso'}</div>
                  </div>
                ))}

                {countLinks(authState.links) === 0 && (
                  <div style={{ background: '#0b1120', border: '1px dashed rgba(148, 163, 184, 0.3)', borderRadius: '10px', padding: '0.9rem', textAlign: 'center', fontSize: '0.82rem', color: '#cbd5e1' }}>
                    Aún no tienes condominios vinculados a este teléfono. ¡Puedes crear el tuyo en vivo en menos de 1 minuto con Sofía IA!
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <a
                  href={buildAppSsoUrl(ssoLaunchPayload, '/')}
                  style={{ ...primaryBtnStyle, flex: 1, textAlign: 'center', textDecoration: 'none' }}
                >
                  🚀 Abrir app.iacondo.com
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setShowOtpLoginModal(false);
                    setAssistantStep('condo_details');
                    setAssistantOpen(true);
                  }}
                  style={secondaryBtnStyle}
                >
                  + Crear mi Condominio aquí
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  persistAuth(null);
                  setOtpModalPhone('');
                  setOtpModalCode('');
                  setOtpModalStep('phone');
                }}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.75rem', cursor: 'pointer', textAlign: 'center' }}
              >
                Usar otro número de teléfono
              </button>
            </div>
          )}
        </ModalBackdrop>
      )}
    </div>
  );
}

function DemoOrRealBadge({ isDemo, small = false }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: small ? '0.12rem 0.45rem' : '0.18rem 0.55rem',
        borderRadius: '999px',
        fontSize: small ? '0.64rem' : '0.68rem',
        fontWeight: '900',
        letterSpacing: '0.4px',
        background: isDemo ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.22)',
        color: isDemo ? '#fde68a' : '#6ee7b7',
        border: `1px solid ${isDemo ? 'rgba(245, 158, 11, 0.45)' : 'rgba(16, 185, 129, 0.5)'}`,
        flexShrink: 0
      }}
    >
      {isDemo ? 'DEMO' : 'REAL'}
    </span>
  );
}

function ModalBackdrop({ children, onClose }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: 'rgba(2, 6, 23, 0.85)',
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
          maxWidth: '520px',
          maxHeight: '90dvh',
          overflowY: 'auto',
          background: '#0f172a',
          border: '1.5px solid rgba(56, 189, 248, 0.42)',
          borderRadius: '18px',
          padding: '1.35rem',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78)',
          position: 'relative'
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar modal"
          style={{
            position: 'absolute',
            top: '0.9rem',
            right: '0.9rem',
            background: 'rgba(30, 41, 59, 0.85)',
            border: '1px solid rgba(148, 163, 184, 0.3)',
            color: '#cbd5e1',
            borderRadius: '8px',
            padding: '0.25rem 0.55rem',
            fontWeight: '800',
            cursor: 'pointer'
          }}
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.78rem',
  fontWeight: '700',
  color: '#cbd5e1',
  marginBottom: '0.3rem'
};

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '0.68rem 0.8rem',
  borderRadius: '10px',
  border: '1px solid rgba(148, 163, 184, 0.3)',
  background: '#0b1120',
  color: '#ffffff',
  fontSize: '0.88rem'
};

const primaryBtnStyle = {
  padding: '0.65rem 1.05rem',
  borderRadius: '10px',
  border: 'none',
  background: 'linear-gradient(135deg, #0ea5e9, #10b981)',
  color: '#ffffff',
  fontWeight: '900',
  fontSize: '0.84rem',
  cursor: 'pointer'
};

const secondaryBtnStyle = {
  padding: '0.65rem 1rem',
  borderRadius: '10px',
  border: '1px solid rgba(148, 163, 184, 0.3)',
  background: 'rgba(30, 41, 59, 0.7)',
  color: '#cbd5e1',
  fontWeight: '700',
  fontSize: '0.82rem',
  cursor: 'pointer'
};
