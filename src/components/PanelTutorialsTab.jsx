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
    if (!videoFile && !videoUrl.trim()) {
      showToast?.('⚠️ Selecciona un archivo .mp4 o pega una URL de video.');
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
      } else {
        formData.append('videoUrl', videoUrl.trim());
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
      showToast?.('✅ Video tutorial guardado y disponible para los agentes.');
      setTitle('');
      setWhenToUse('');
      setCaption('');
      setVideoUrl('');
      setVideoFile(null);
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

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.92)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          borderRadius: '16px',
          padding: '1.25rem'
        }}
      >
        <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc' }}>
          🎥 Subir Nuevo Video Tutorial (Nativo para WhatsApp)
        </h3>
        <p style={{ margin: '0 0 1rem 0', fontSize: '0.84rem', color: '#94a3b8' }}>
          Sube archivos <strong>.mp4</strong> (hasta 25 MB, se reproducen directo dentro de WhatsApp) o pega una URL. Indica cuándo debe usarlo la IA y los agentes lo enviarán automáticamente cuando corresponda.
        </p>

        <form onSubmit={handleCreate} style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '0.3rem' }}>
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
                  border: '1px solid rgba(148,163,184,0.3)',
                  background: '#060d18',
                  color: '#fff'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '0.3rem' }}>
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
                  border: '1px solid rgba(148,163,184,0.3)',
                  background: '#060d18',
                  color: '#fff'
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
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '0.3rem' }}>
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
                border: '1px solid rgba(148,163,184,0.3)',
                background: '#060d18',
                color: '#fff'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '0.3rem' }}>
                Subir archivo MP4 (máx. 25 MB)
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
                  border: '1px dashed rgba(56,189,248,0.4)',
                  background: '#060d18',
                  color: '#cbd5e1',
                  fontSize: '0.8rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '0.3rem' }}>
                O pegar URL externa (.mp4 / YouTube)
              </label>
              <input
                type="url"
                disabled={Boolean(videoFile)}
                placeholder={videoFile ? 'Archivo MP4 seleccionado' : 'https://...'}
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(148,163,184,0.3)',
                  background: '#060d18',
                  color: '#fff',
                  opacity: videoFile ? 0.55 : 1
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '0.3rem' }}>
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
                border: '1px solid rgba(148,163,184,0.3)',
                background: '#060d18',
                color: '#fff'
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
                background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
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
          background: 'rgba(15, 23, 42, 0.92)',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          borderRadius: '16px',
          padding: '1.25rem'
        }}
      >
        <strong style={{ fontSize: '1rem', color: '#f8fafc', display: 'block', marginBottom: '0.85rem' }}>
          📚 Biblioteca de Tutoriales ({tutorials.length})
        </strong>

        {loading ? (
          <div style={{ color: '#94a3b8', padding: '1rem' }}>Cargando tutoriales...</div>
        ) : tutorials.length === 0 ? (
          <div style={{ color: '#94a3b8', padding: '1rem' }}>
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
                  border: `1px solid ${t.active !== false ? 'rgba(16, 185, 129, 0.35)' : 'rgba(148,163,184,0.2)'}`,
                  background: '#060d18',
                  display: 'grid',
                  gap: '0.75rem'
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#f8fafc' }}>
                      🎬 {t.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#38bdf8', marginTop: '0.2rem', fontWeight: 700 }}>
                      {AUDIENCE_LABELS[t.audience] || AUDIENCE_LABELS.todos}
                      {t.fileSizeBytes ? ` • ${(t.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(t)}
                      style={{
                        padding: '0.35rem 0.7rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: t.active !== false ? 'rgba(16,185,129,0.2)' : 'rgba(148,163,184,0.2)',
                        color: t.active !== false ? '#34d399' : '#94a3b8',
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
                        border: '1px solid rgba(239,68,68,0.4)',
                        background: 'transparent',
                        color: '#fca5a5',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                    >
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>

                {t.whenToUse && (
                  <div style={{ fontSize: '0.82rem', color: '#cbd5e1', background: 'rgba(15,23,42,0.8)', padding: '0.55rem 0.75rem', borderRadius: '8px' }}>
                    <strong>Cuándo enviarlo:</strong> {t.whenToUse}
                  </div>
                )}

                {t.videoUrl && (/\.mp4(?:\?|$)/i.test(t.videoUrl) || t.gridFsFileId) ? (
                  <video
                    src={t.videoUrl}
                    controls
                    preload="metadata"
                    style={{ width: '100%', maxHeight: '280px', borderRadius: '10px', background: '#000' }}
                  />
                ) : t.videoUrl ? (
                  <a href={t.videoUrl} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', fontSize: '0.82rem' }}>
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
                      border: '1px solid rgba(148,163,184,0.3)',
                      background: '#0f172a',
                      color: '#fff',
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
