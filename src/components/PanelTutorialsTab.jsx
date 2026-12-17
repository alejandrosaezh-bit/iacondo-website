import React, { useState, useEffect, useCallback } from 'react';

const AUDIENCE_LABELS = {
  garita: '🛡️ Garitas / Vigilantes',
  vecino: '🏠 Vecinos / Propietarios',
  junta: '🏛️ Junta / Administradores',
  todos: '🌐 Todos los públicos'
};

export default function PanelTutorialsTab({ apiBase, authFetch, showToast }) {
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState('garita');
  const [whenToUse, setWhenToUse] = useState('');
  const [caption, setCaption] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [hdVideoUrl, setHdVideoUrl] = useState('');
  const [hdVideoFile, setHdVideoFile] = useState(null);

  const [testPhoneById, setTestPhoneById] = useState({});
  const [sendingTestId, setSendingTestId] = useState(null);

  const loadTutorials = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch(`${apiBase}/api/iacondo-tutorials`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        setTutorials(data.tutorials || []);
      }
    } catch {
      // noop
    } finally {
      setLoading(false);
    }
  }, [apiBase, authFetch]);

  useEffect(() => {
    loadTutorials();
  }, [loadTutorials]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!videoFile && !videoUrl.trim() && !hdVideoFile && !hdVideoUrl.trim()) {
      showToast?.('⚠️ Selecciona un archivo .mp4 (máx. 100 MB) o pega una URL de video.');
      return;
    }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('iacondo_panel_token') || '';
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('audience', audience);
      formData.append('whenToUse', whenToUse.trim());
      formData.append('caption', caption.trim());
      if (videoFile) {
        formData.append('videoFile', videoFile);
      } else if (videoUrl.trim()) {
        formData.append('videoUrl', videoUrl.trim());
      }
      if (hdVideoFile) {
        formData.append('hdVideoFile', hdVideoFile);
      } else if (hdVideoUrl.trim()) {
        formData.append('hdVideoUrl', hdVideoUrl.trim());
      }

      const res = await fetch(`${apiBase}/api/iacondo-tutorials`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        showToast?.(`⚠️ ${data?.error || 'Error subiendo tutorial'}`);
        return;
      }
      showToast?.('✅ Video tutorial guardado y disponible para los agentes y iacondo.com/videos.');
      setTitle('');
      setWhenToUse('');
      setCaption('');
      setVideoUrl('');
      setVideoFile(null);
      setHdVideoUrl('');
      setHdVideoFile(null);
      await loadTutorials();
    } catch (err) {
      showToast?.(`⚠️ ${err.message || 'Error subiendo video'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (tut) => {
    try {
      const res = await authFetch(`${apiBase}/api/iacondo-tutorials/${tut._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !tut.active })
      });
      if (res.ok) {
        await loadTutorials();
      }
    } catch {}
  };

  const handleDelete = async (tut) => {
    if (!window.confirm(`¿Eliminar el tutorial "${tut.title}"?`)) return;
    try {
      const res = await authFetch(`${apiBase}/api/iacondo-tutorials/${tut._id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showToast?.('🗑️ Tutorial eliminado.');
        await loadTutorials();
      }
    } catch {}
  };

  const handleSendTest = async (tut) => {
    const phone = String(testPhoneById[tut._id] || '').trim();
    if (!phone) {
      showToast?.('⚠️ Escribe un número de WhatsApp para enviar la prueba.');
      return;
    }
    setSendingTestId(tut._id);
    try {
      const res = await authFetch(`${apiBase}/api/iacondo-tutorials/${tut._id}/send-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        showToast?.(`📤 Video tutorial enviado por WhatsApp a ${phone}.`);
      } else {
        showToast?.(`⚠️ ${data?.reason || data?.error || 'No se pudo enviar el video'}`);
      }
    } catch (err) {
      showToast?.(`⚠️ ${err.message}`);
    } finally {
      setSendingTestId(null);
    }
  };

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', audience: 'todos', whenToUse: '', caption: '', hdVideoUrl: '' });
  const [editVideoFile, setEditVideoFile] = useState(null);
  const [editHdVideoFile, setEditHdVideoFile] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const TUTORIAL_PRESETS = [
    {
      label: '🛡️ Video Garita 01 v3',
      title: 'Guía Rápida para Oficiales de Garita (QR, Cédula y Placas)',
      audience: 'garita',
      whenToUse: 'Enviar automáticamente cuando un oficial o vigilante de garita escriba por primera vez, pregunte cómo usar la app de vigilancia, cómo escanear pases QR, leer cédulas o placas vehiculares, o registrar entradas de visitantes y deliverys.',
      caption: '🛡️ ¡Hola! Aquí tienes esta guía rápida de 1 minuto para validar visitas, pases QR, cédulas y placas desde la garita con IA Condo.',
      driveHint: 'Drive: Redes y Video Garita → Pequeño WhatsApp + v3 (50 MB)'
    },
    {
      label: '📲 Comenzar a usarlo — Vecino',
      title: 'Cómo Comenzar en IA Condo como Vecino (Alta y Garita)',
      audience: 'vecino',
      whenToUse: 'Enviar cuando un vecino nuevo pregunte cómo darse de alta, cómo entrar a la app sin contraseña (código WhatsApp de 6 dígitos), cómo registrar su casa o apartamento, o cómo vincular el número de su garita.',
      caption: '📲 Así de fácil comienzas en IA Condo en menos de 2 minutos: entra con tu WhatsApp y vincula tu garita al instante.',
      driveHint: 'Drive: Comenzar a usarlo Vecino → Pequeño WhatsApp + 4K (75 MB)'
    },
    {
      label: '🎟️ Acceso Invitados (Pases QR)',
      title: 'Cómo Invitar Visitas, Familiares y Deliverys con Pase QR',
      audience: 'vecino',
      whenToUse: 'Enviar cuando un residente pregunte cómo anunciar una visita, crear una nueva invitación, compartir un pase QR por WhatsApp, autorizar un delivery o técnico, o evitar llamadas a la garita.',
      caption: '🎟️ Mira en menos de 1 minuto cómo enviar pases QR a tus visitas y deliverys y recibir alerta en vivo cuando lleguen a la garita.',
      driveHint: 'Drive: Acceso Invitados → Pequeño WhatsApp + Grande HD 1080p'
    },
    {
      label: '✨ Conoce IA Condo (Dinámica v2 Final)',
      title: 'Conoce IA Condo: Tu Condominio Inteligente en 2 Minutos',
      audience: 'todos',
      whenToUse: 'Enviar cuando un prospecto, vecino o administrador pregunte qué es IA Condo, cómo funciona el sistema completo, pida un video corto para conocer la plataforma o quiera compartir una presentación dinámica con otros vecinos.',
      caption: '✨ Descubre en 2 minutos cómo IA Condo transforma la seguridad en garita, los pagos y la comunicación de tu comunidad.',
      driveHint: 'Drive: Conoce IACondo - Ventajas Completas → Version Dinamica v2 Final (Pequeño + Grande HD 1080p)'
    },
    {
      label: '🏛️ Ventajas Completas (Subtitulado · Junta)',
      title: 'Ventajas Completas de IA Condo para Juntas y Administradores',
      audience: 'junta',
      whenToUse: 'Enviar cuando un miembro de la Junta Directiva, administrador o comité pregunte por todas las ventajas del sistema, finanzas en USD/BCV con IA, conciliación bancaria, migración automática desde Excel/PDF, o pida un video completo subtitulado para reenviar al grupo de la Junta.',
      caption: '🏛️ Aquí tienes la presentación completa (con subtítulos) de todas las ventajas de IA Condo para Juntas, Administración y Vecinos.',
      driveHint: 'Drive: Conoce IACondo - Ventajas Completas → Ventajas Completas - Subtitulado (Pequeño + Grande HD 1080p)'
    }
  ];

  const applyPreset = (p) => {
    setTitle(p.title);
    setAudience(p.audience);
    setWhenToUse(p.whenToUse);
    setCaption(p.caption);
    if (p.driveHint) {
      showToast?.(`✨ Plantilla aplicada. ${p.driveHint}`);
    }
  };

  const applyPresetToEdit = (p) => {
    setEditForm((prev) => ({
      ...prev,
      title: p.title,
      audience: p.audience,
      whenToUse: p.whenToUse,
      caption: p.caption
    }));
  };

  const startEdit = (tut) => {
    setEditingId(tut._id);
    setEditVideoFile(null);
    setEditHdVideoFile(null);
    setEditForm({
      title: tut.title || '',
      audience: tut.audience || 'todos',
      whenToUse: tut.whenToUse || '',
      caption: tut.caption || '',
      hdVideoUrl: tut.hdVideoUrl || ''
    });
  };

  const handleSaveEdit = async (tutId) => {
    if (!editForm.title.trim()) {
      showToast?.('⚠️ El título es obligatorio.');
      return;
    }
    setSavingEdit(true);
    try {
      let res;
      if (editVideoFile || editHdVideoFile) {
        const token = localStorage.getItem('iacondo_panel_token') || '';
        const fd = new FormData();
        fd.append('title', editForm.title.trim());
        fd.append('audience', editForm.audience);
        fd.append('whenToUse', editForm.whenToUse.trim());
        fd.append('caption', editForm.caption.trim());
        if (!editHdVideoFile && editForm.hdVideoUrl.trim()) {
          fd.append('hdVideoUrl', editForm.hdVideoUrl.trim());
        }
        if (editVideoFile) fd.append('videoFile', editVideoFile);
        if (editHdVideoFile) fd.append('hdVideoFile', editHdVideoFile);
        res = await fetch(`${apiBase}/api/iacondo-tutorials/${tutId}`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
          body: fd
        });
      } else {
        res = await authFetch(`${apiBase}/api/iacondo-tutorials/${tutId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: editForm.title.trim(),
            audience: editForm.audience,
            whenToUse: editForm.whenToUse.trim(),
            caption: editForm.caption.trim(),
            hdVideoUrl: editForm.hdVideoUrl.trim()
          })
        });
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        showToast?.('✅ Configuración y videos actualizados.');
        setEditingId(null);
        setEditVideoFile(null);
        setEditHdVideoFile(null);
        await loadTutorials();
      } else {
        showToast?.(`⚠️ ${data?.error || 'No se pudo actualizar el video.'}`);
      }
    } catch (err) {
      showToast?.(`⚠️ ${err.message}`);
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #a7f3d0',
          borderRadius: '16px',
          padding: '1.25rem'
        }}
      >
        <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
          🎥 Subir Nuevo Video Tutorial (Pequeño WhatsApp + Grande HD)
        </h3>
        <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.84rem', color: '#52616b' }}>
          Sube archivos <strong>.mp4 hasta 100 MB</strong> (versión ligera para WhatsApp + versión HD para web/Drive) o pega una URL. Todos los videos activos se muestran también en <strong>iacondo.com/videos</strong>.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.9rem' }}>
          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#0f766e', alignSelf: 'center' }}>
            ✨ Plantillas rápidas:
          </span>
          {TUTORIAL_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              style={{
                padding: '0.3rem 0.62rem',
                borderRadius: '999px',
                border: '1px solid #a7f3d0',
                background: '#ecfdf5',
                color: '#065f46',
                fontSize: '0.73rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleCreate} style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
                Título del Tutorial *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Uso de la App de Garita para Vigilantes"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #d5e2dd',
                  background: '#f8faf9',
                  color: '#0f172a'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
                Audiencia / Quién lo recibe *
              </label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #d5e2dd',
                  background: '#f8faf9',
                  color: '#0f172a'
                }}
              >
                <option value="garita">🛡️ Garitas / Vigilantes (se envía también al dar bienvenida)</option>
                <option value="vecino">🏠 Vecinos / Propietarios (Carlos IA / Sofía)</option>
                <option value="junta">🏛️ Junta / Administradores</option>
                <option value="todos">🌐 Todos los públicos</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
              Cuándo deben enviarlo los agentes (instrucción para la IA) *
            </label>
            <textarea
              rows={2}
              required
              placeholder="Ej. Enviar cuando un oficial de garita ingrese por primera vez o pregunte cómo escanear códigos QR, registrar visitas o validar placas."
              value={whenToUse}
              onChange={(e) => setWhenToUse(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #d5e2dd',
                background: '#f8faf9',
                color: '#0f172a'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
                📱 Versión Pequeña / WhatsApp (.mp4, máx. 100 MB · ideal ≤ 16 MB)
              </label>
              <input
                type="file"
                accept="video/mp4,video/*"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: '1px dashed #a7f3d0',
                  background: '#f8faf9',
                  color: '#334155',
                  fontSize: '0.8rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
                O URL versión pequeña (.mp4)
              </label>
              <input
                type="url"
                disabled={Boolean(videoFile)}
                placeholder={videoFile ? 'Archivo MP4 pequeño seleccionado' : 'https://...'}
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #d5e2dd',
                  background: '#f8faf9',
                  color: '#0f172a',
                  opacity: videoFile ? 0.55 : 1
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
                🎬 Versión Grande / HD (.mp4, máx. 100 MB · Web / Drive)
              </label>
              <input
                type="file"
                accept="video/mp4,video/*"
                onChange={(e) => setHdVideoFile(e.target.files?.[0] || null)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: '1px dashed #93c5fd',
                  background: '#f8fafc',
                  color: '#334155',
                  fontSize: '0.8rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
                O URL versión grande / Google Drive
              </label>
              <input
                type="url"
                disabled={Boolean(hdVideoFile)}
                placeholder={hdVideoFile ? 'Archivo MP4 HD seleccionado' : 'https://drive.google.com/...'}
                value={hdVideoUrl}
                onChange={(e) => setHdVideoUrl(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #d5e2dd',
                  background: '#f8faf9',
                  color: '#0f172a',
                  opacity: hdVideoFile ? 0.55 : 1
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
              Texto de acompañamiento en WhatsApp (opcional)
            </label>
            <input
              type="text"
              placeholder="Ej. 🎬 Aquí tienes este video rápido de 1 minuto para empezar."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '0.6rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #d5e2dd',
                background: '#f8faf9',
                color: '#0f172a'
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '0.7rem 1.35rem',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #0b5d40 0%, #0f766e 100%)',
                color: '#fff',
                fontWeight: 800,
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.65 : 1
              }}
            >
              {submitting ? '⏳ Subiendo video...' : '💾 Guardar Tutorial para Agentes IA'}
            </button>
          </div>
        </form>
      </div>

      <div
        style={{
          background: '#ffffff',
          border: '1px solid #d5e2dd',
          borderRadius: '16px',
          padding: '1.25rem'
        }}
      >
        <strong style={{ fontSize: '1rem', color: '#0f172a', display: 'block', marginBottom: '0.85rem' }}>
          📚 Biblioteca de Tutoriales ({tutorials.length})
        </strong>

        {loading ? (
          <div style={{ color: '#52616b', padding: '1rem' }}>Cargando tutoriales...</div>
        ) : tutorials.length === 0 ? (
          <div style={{ color: '#52616b', padding: '1rem' }}>
            Aún no has subido ningún video tutorial. Sube tu primer video arriba para que los agentes comiencen a enviarlo.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {tutorials.map((t) => (
              <div
                key={t._id}
                style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  border: `1px solid ${t.active !== false ? '#a7f3d0' : '#d5e2dd'}`,
                  background: '#f8faf9',
                  display: 'grid',
                  gap: '0.75rem'
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#0f172a' }}>
                      🎬 {t.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#0f766e', marginTop: '0.2rem', fontWeight: 700 }}>
                      {AUDIENCE_LABELS[t.audience] || AUDIENCE_LABELS.todos}
                      {t.fileSizeBytes ? ` • Pequeño: ${(t.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB` : ''}
                      {t.hdFileSizeBytes ? ` • HD: ${(t.hdFileSizeBytes / (1024 * 1024)).toFixed(1)} MB` : ''}
                      {t.hdVideoUrl && t.hdVideoUrl !== t.videoUrl && (
                        <>
                          {' • '}
                          <a href={t.hdVideoUrl} target="_blank" rel="noreferrer" style={{ color: '#0284c7', textDecoration: 'underline' }}>
                            🎬 Ver HD
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => (editingId === t._id ? setEditingId(null) : startEdit(t))}
                      style={{
                        padding: '0.35rem 0.7rem',
                        borderRadius: '8px',
                        border: '1px solid #bae6fd',
                        background: editingId === t._id ? '#e0f2fe' : '#f0f9ff',
                        color: '#0369a1',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                    >
                      {editingId === t._id ? '✖ Cerrar' : '✏️ Editar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(t)}
                      style={{
                        padding: '0.35rem 0.7rem',
                        borderRadius: '8px',
                        border: t.active !== false ? '1px solid #a7f3d0' : '1px solid #d5e2dd',
                        background: t.active !== false ? '#ecfdf5' : '#f1f5f3',
                        color: t.active !== false ? '#065f46' : '#52616b',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                    >
                      {t.active !== false ? '✅ Activo' : '⏸️ Pausado'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(t)}
                      style={{
                        padding: '0.35rem 0.65rem',
                        borderRadius: '8px',
                        border: '1px solid #fecaca',
                        background: 'transparent',
                        color: '#b91c1c',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                    >
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>

                {editingId === t._id ? (
                  <div style={{ display: 'grid', gap: '0.6rem', background: '#ffffff', padding: '0.85rem', borderRadius: '10px', border: '1px solid #bae6fd' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0369a1' }}>✨ Aplicar plantilla mejorada:</span>
                      {TUTORIAL_PRESETS.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => applyPresetToEdit(p)}
                          style={{
                            padding: '0.24rem 0.55rem',
                            borderRadius: '999px',
                            border: '1px solid #bae6fd',
                            background: '#f0f9ff',
                            color: '#0369a1',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.6rem' }}>
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="Título del tutorial"
                        style={{ padding: '0.52rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                      />
                      <select
                        value={editForm.audience}
                        onChange={(e) => setEditForm((p) => ({ ...p, audience: e.target.value }))}
                        style={{ padding: '0.52rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                      >
                        <option value="garita">🛡️ Garitas / Vigilantes</option>
                        <option value="vecino">🏠 Vecinos / Propietarios</option>
                        <option value="junta">🏛️ Junta / Administradores</option>
                        <option value="todos">🌐 Todos los públicos</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={editForm.whenToUse}
                      onChange={(e) => setEditForm((p) => ({ ...p, whenToUse: e.target.value }))}
                      placeholder="Cuándo debe enviarlo la IA..."
                      style={{ padding: '0.52rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                    />
                    <input
                      type="text"
                      value={editForm.caption}
                      onChange={(e) => setEditForm((p) => ({ ...p, caption: e.target.value }))}
                      placeholder="Texto de acompañamiento en WhatsApp"
                      style={{ padding: '0.52rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.6rem' }}>
                      <label style={{ display: 'grid', gap: '0.22rem', fontSize: '0.73rem', fontWeight: 700, color: '#334155' }}>
                        <span>📱 Reemplazar Pequeño WhatsApp (.mp4)</span>
                        <input
                          type="file"
                          accept="video/mp4,video/*"
                          onChange={(e) => setEditVideoFile(e.target.files?.[0] || null)}
                          style={{ padding: '0.38rem', borderRadius: '8px', border: '1px dashed #a7f3d0', background: '#f8faf9', fontSize: '0.75rem' }}
                        />
                      </label>
                      <label style={{ display: 'grid', gap: '0.22rem', fontSize: '0.73rem', fontWeight: 700, color: '#334155' }}>
                        <span>🎬 Subir / Reemplazar Grande HD (.mp4)</span>
                        <input
                          type="file"
                          accept="video/mp4,video/*"
                          onChange={(e) => setEditHdVideoFile(e.target.files?.[0] || null)}
                          style={{ padding: '0.38rem', borderRadius: '8px', border: '1px dashed #93c5fd', background: '#f8fafc', fontSize: '0.75rem' }}
                        />
                      </label>
                    </div>
                    <input
                      type="url"
                      disabled={Boolean(editHdVideoFile)}
                      value={editForm.hdVideoUrl}
                      onChange={(e) => setEditForm((p) => ({ ...p, hdVideoUrl: e.target.value }))}
                      placeholder={editHdVideoFile ? 'Archivo MP4 HD seleccionado' : 'URL versión grande HD / Google Drive (opcional)'}
                      style={{ padding: '0.52rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem', opacity: editHdVideoFile ? 0.55 : 1 }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => { setEditingId(null); setEditVideoFile(null); setEditHdVideoFile(null); }}
                        style={{ padding: '0.45rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => handleSaveEdit(t._id)}
                        style={{ padding: '0.45rem 0.95rem', borderRadius: '8px', border: 'none', background: '#0f766e', color: '#fff', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}
                      >
                        {savingEdit ? '⏳ Guardando...' : '💾 Guardar cambios'}
                      </button>
                    </div>
                  </div>
                ) : (
                  t.whenToUse && (
                    <div style={{ fontSize: '0.82rem', color: '#334155', background: '#ffffff', padding: '0.55rem 0.75rem', borderRadius: '8px' }}>
                      <strong>Cuándo enviarlo:</strong> {t.whenToUse}
                    </div>
                  )
                )}

                {t.videoUrl && (/\.mp4(?:\?|$)/i.test(t.videoUrl) || t.gridFsFileId) ? (
                  <video
                    src={t.videoUrl}
                    controls
                    preload="metadata"
                    style={{ width: '100%', maxHeight: '280px', borderRadius: '10px', background: '#000' }}
                  />
                ) : t.videoUrl ? (
                  <a href={t.videoUrl} target="_blank" rel="noreferrer" style={{ color: '#0f766e', fontSize: '0.82rem' }}>
                    🔗 {t.videoUrl}
                  </a>
                ) : null}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="tel"
                    placeholder="Probar envío WhatsApp (ej. 0412...)"
                    value={testPhoneById[t._id] || ''}
                    onChange={(e) => setTestPhoneById((prev) => ({ ...prev, [t._id]: e.target.value }))}
                    style={{
                      flex: '1 1 200px',
                      padding: '0.45rem 0.7rem',
                      borderRadius: '8px',
                      border: '1px solid #d5e2dd',
                      background: '#ffffff',
                      color: '#0f172a',
                      fontSize: '0.8rem'
                    }}
                  />
                  <button
                    type="button"
                    disabled={sendingTestId === t._id}
                    onClick={() => handleSendTest(t)}
                    style={{
                      padding: '0.45rem 0.9rem',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#10b981',
                      color: '#052e16',
                      fontWeight: 800,
                      fontSize: '0.78rem',
                      cursor: sendingTestId === t._id ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {sendingTestId === t._id ? '⏳ Enviando...' : '📤 Probar por WhatsApp'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
