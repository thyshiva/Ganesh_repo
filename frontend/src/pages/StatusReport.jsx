import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const s = {
  page: { minHeight: '100vh', background: '#0f1117' },
  main: { maxWidth: 960, margin: '0 auto', padding: '28px 24px' },
  header: { marginBottom: 28 },
  title: { fontSize: 22, fontWeight: 600, color: '#e8e9ed', letterSpacing: '-0.03em' },
  subtitle: { fontSize: 13, color: '#4b5563', marginTop: 4 },
  statusCard: (type) => ({
    background: '#161820', border: `1px solid ${type === 'error' ? '#ef444433' : '#1e2130'}`,
    borderRadius: 14, padding: '24px',
    display: 'flex', flexDirection: 'column', gap: 16,
  }),
  infoRow: { display: 'flex', gap: 8, alignItems: 'flex-start' },
  infoIcon: { fontSize: 20, flexShrink: 0 },
  infoContent: { flex: 1 },
  infoTitle: { fontSize: 15, fontWeight: 500, color: '#e8e9ed', marginBottom: 4 },
  infoText: { fontSize: 13, color: '#4b5563', lineHeight: 1.6 },
  metaGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10,
    background: '#0f1117', borderRadius: 8, padding: '14px 16px',
  },
  metaLabel: { fontSize: 11, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.05em' },
  metaValue: { fontSize: 13, color: '#9ca3af', marginTop: 2, fontFamily: "'DM Mono', monospace", wordBreak: 'break-all' },
  btn: (variant) => ({
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '10px 20px', borderRadius: 10, fontFamily: 'inherit',
    fontSize: 13, fontWeight: 500, cursor: 'pointer', border: 'none',
    background: variant === 'primary' ? '#4f46e5' : '#1e2130',
    color: variant === 'primary' ? '#fff' : '#9ca3af',
    transition: 'opacity 0.15s',
  }),
  btnRow: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  stepsCard: {
    background: '#161820', border: '1px solid #1e2130', borderRadius: 14, padding: '24px',
    marginTop: 16,
  },
  stepsTitle: { fontSize: 13, fontWeight: 500, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 },
  step: { display: 'flex', gap: 14, marginBottom: 16 },
  stepNum: {
    width: 24, height: 24, borderRadius: '50%',
    background: '#0f1117', border: '1px solid #2a2d3a',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 600, color: '#6366f1', flexShrink: 0, marginTop: 1,
  },
  stepText: { fontSize: 13, color: '#6b7280', lineHeight: 1.6 },
  stepCode: { fontFamily: "'DM Mono', monospace", background: '#0f1117', padding: '2px 6px', borderRadius: 4, fontSize: 12, color: '#818cf8' },
  viewerWrap: {
    background: '#161820', border: '1px solid #1e2130', borderRadius: 14, overflow: 'hidden',
    marginTop: 16,
  },
  viewerToolbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 16px', borderBottom: '1px solid #1e2130',
  },
  viewerTitle: { fontSize: 13, color: '#9ca3af' },
  iframe: { width: '100%', height: 600, border: 'none', background: '#0f1117' },
  badge: (color) => ({
    display: 'inline-block', fontSize: 11, padding: '2px 8px',
    borderRadius: 20, background: color + '22', color, fontWeight: 500,
  }),
};

export default function StatusReport() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [reportUrl, setReportUrl] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInfo();
  }, []);

  const fetchInfo = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/report/info');
      setInfo(res.data);
    } catch (err) {
      setError('Failed to reach the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true); setError('');
    try {
      const res = await axios.get('/api/report/download', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      }));
      setReportUrl(url);
      // Also trigger direct download
      const a = document.createElement('a');
      a.href = url; a.download = 'status-report.pptx'; a.click();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to fetch report.';
      setError(msg);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div style={s.page}>
      <Navbar />
      <main style={s.main}>
        <div style={s.header}>
          <h1 style={s.title}>Last Status Report</h1>
          <p style={s.subtitle}>Fetched from Adobe SharePoint</p>
        </div>

        {loading ? (
          <div style={{ color: '#4b5563', fontSize: 13, padding: '40px 0', textAlign: 'center' }}>
            Checking SharePoint connection...
          </div>
        ) : (
          <>
            <div style={s.statusCard(info?.configured ? 'ok' : 'warn')}>
              <div style={s.infoRow}>
                <span style={s.infoIcon}>{info?.configured ? '✅' : '⚙️'}</span>
                <div style={s.infoContent}>
                  <div style={s.infoTitle}>
                    {info?.configured ? 'SharePoint connected' : 'SharePoint not yet configured'}
                    {' '}
                    <span style={s.badge(info?.configured ? '#10b981' : '#f59e0b')}>
                      {info?.configured ? 'Ready' : 'Setup needed'}
                    </span>
                  </div>
                  <div style={s.infoText}>{info?.message}</div>
                </div>
              </div>

              {info && (
                <div style={s.metaGrid}>
                  <div>
                    <div style={s.metaLabel}>Site URL</div>
                    <div style={s.metaValue}>{info.siteUrl || '— not set'}</div>
                  </div>
                  <div>
                    <div style={s.metaLabel}>Report path</div>
                    <div style={s.metaValue}>{info.reportPath || '— not set'}</div>
                  </div>
                  <div>
                    <div style={s.metaLabel}>Format</div>
                    <div style={s.metaValue}>PowerPoint (.pptx)</div>
                  </div>
                  <div>
                    <div style={s.metaLabel}>Authentication</div>
                    <div style={s.metaValue}>Microsoft Graph API (client credentials)</div>
                  </div>
                </div>
              )}

              {error && (
                <div style={{ color: '#f87171', fontSize: 13, background: '#ef444411', borderRadius: 8, padding: '10px 14px' }}>
                  {error}
                </div>
              )}

              <div style={s.btnRow}>
                <button style={s.btn('primary')} onClick={handleDownload} disabled={downloading || !info?.configured}>
                  {downloading ? 'Fetching...' : '⬇ Download report'}
                </button>
                <button style={s.btn('secondary')} onClick={fetchInfo}>↻ Refresh status</button>
              </div>
            </div>

            {/* Setup instructions if not configured */}
            {!info?.configured && (
              <div style={s.stepsCard}>
                <div style={s.stepsTitle}>How to connect SharePoint</div>
                {[
                  ['Register an Azure AD app at', 'portal.azure.com', 'with permission', 'Sites.Read.All'],
                  ['Copy the Client ID, Client Secret, and Tenant ID from the app registration'],
                  ['Open your', '.env', 'file and fill in the four', 'SHAREPOINT_*', 'variables'],
                  ['Set', 'SHAREPOINT_REPORT_PATH', 'to the path of your .pptx inside SharePoint — e.g.', '/Shared Documents/Reports/Q2-status.pptx'],
                  ['Restart the backend server — the download button will activate automatically'],
                ].map((parts, i) => (
                  <div key={i} style={s.step}>
                    <div style={s.stepNum}>{i + 1}</div>
                    <div style={s.stepText}>
                      {parts.map((p, j) => (
                        j % 2 === 0
                          ? <span key={j}>{p} </span>
                          : <code key={j} style={s.stepCode}>{p}</code>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Viewer shown after download */}
            {reportUrl && (
              <div style={s.viewerWrap}>
                <div style={s.viewerToolbar}>
                  <span style={s.viewerTitle}>status-report.pptx — downloaded</span>
                  <a href={reportUrl} download="status-report.pptx" style={{ ...s.btn('secondary'), textDecoration: 'none', fontSize: 12 }}>
                    Save file
                  </a>
                </div>
                <div style={{ padding: 24, textAlign: 'center', color: '#4b5563', fontSize: 13 }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>📊</div>
                  <div>Your status report has been downloaded.</div>
                  <div style={{ marginTop: 6 }}>Open it in PowerPoint or upload to Google Slides to view.</div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
