import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import SprintCard from '../components/SprintCard';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const s = {
  page: { minHeight: '100vh', background: '#0f1117' },
  main: { maxWidth: 1200, margin: '0 auto', padding: '28px 24px' },
  pageHeader: { marginBottom: 28 },
  pageTitle: { fontSize: 22, fontWeight: 600, color: '#e8e9ed', letterSpacing: '-0.03em' },
  pageSubtitle: { fontSize: 13, color: '#4b5563', marginTop: 4 },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 28 },
  summaryCard: {
    background: '#161820', border: '1px solid #1e2130', borderRadius: 12,
    padding: '16px 18px',
  },
  summaryVal: { fontSize: 28, fontWeight: 600, color: '#e8e9ed', lineHeight: 1 },
  summaryLabel: { fontSize: 11, color: '#4b5563', marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.05em' },
  sectionTitle: { fontSize: 13, fontWeight: 500, color: '#6b7280', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.06em' },
  sprintGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 16, marginBottom: 32 },
  overallChartCard: {
    background: '#161820', border: '1px solid #1e2130', borderRadius: 14,
    padding: '20px 22px', marginBottom: 28,
    display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap',
  },
  chartWrap: { width: 180, height: 180, flexShrink: 0 },
  overallLegend: { flex: 1, minWidth: 200 },
  legendRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 },
  legendDot: (color) => ({ width: 10, height: 10, borderRadius: 3, background: color, flexShrink: 0 }),
  legendLabel: { fontSize: 13, color: '#9ca3af', flex: 1 },
  legendPts: { fontSize: 13, fontWeight: 500, color: '#e8e9ed', fontFamily: "'DM Mono', monospace" },
  progressBar: { height: 3, background: '#1e2130', borderRadius: 2, marginTop: 4 },
  progressFill: (pct, color) => ({ height: '100%', width: `${pct}%`, background: color, borderRadius: 2, transition: 'width 0.6s ease' }),
  emptyState: {
    textAlign: 'center', padding: '60px 24px',
    background: '#161820', border: '1px solid #1e2130', borderRadius: 14,
  },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: 500, color: '#e8e9ed', marginBottom: 8 },
  emptyText: { fontSize: 13, color: '#4b5563', lineHeight: 1.6 },
  emptyCode: { fontFamily: "'DM Mono', monospace", background: '#0f1117', padding: '2px 6px', borderRadius: 4, fontSize: 12 },
  error: { background: '#ef444411', border: '1px solid #ef444433', borderRadius: 10, padding: '16px 20px', color: '#f87171', fontSize: 14 },
  loader: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '60px 0' },
  loaderText: { fontSize: 13, color: '#4b5563' },
  filterRow: { display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' },
  filterBtn: (active) => ({
    fontSize: 12, padding: '5px 14px', borderRadius: 20,
    border: '1px solid ' + (active ? '#4f46e5' : '#1e2130'),
    background: active ? '#1e2035' : 'transparent',
    color: active ? '#818cf8' : '#6b7280',
    cursor: 'pointer', fontFamily: 'inherit',
  }),
};

const STATUS_COLORS = {
  'Done': '#10b981',
  'In Progress': '#6366f1',
  'To Do': '#374151',
  'Blocked': '#ef4444',
};

export default function Dashboard() {
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchSprints();
  }, []);

  const fetchSprints = async () => {
    setLoading(true); setError('');
    try {
      const res = await axios.get('/api/sprints');
      setSprints(res.data.sprints || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load sprint data.');
    } finally {
      setLoading(false);
    }
  };

  // Aggregate totals across all sprints
  const totals = sprints.reduce((acc, sprint) => {
    acc.stories += sprint.totalStories || 0;
    acc.points += sprint.totalPoints || 0;
    Object.entries(sprint.statusGroups || {}).forEach(([status, data]) => {
      if (!acc.byStatus[status]) acc.byStatus[status] = { count: 0, points: 0 };
      acc.byStatus[status].count += data.count;
      acc.byStatus[status].points += data.points;
    });
    return acc;
  }, { stories: 0, points: 0, byStatus: {} });

  const donePoints = totals.byStatus['Done']?.points || 0;
  const overallPct = totals.points ? Math.round(donePoints / totals.points * 100) : 0;
  const blockedCount = sprints.reduce((a, s) => a + (s.statusGroups?.['Blocked']?.count || 0), 0);

  const overallChartData = {
    labels: Object.keys(totals.byStatus),
    datasets: [{
      data: Object.values(totals.byStatus).map(v => v.points),
      backgroundColor: Object.keys(totals.byStatus).map(k => STATUS_COLORS[k] || '#8b5cf6'),
      borderColor: '#161820',
      borderWidth: 2,
    }],
  };

  const filteredSprints = sprints.filter(sprint => {
    if (filter === 'blocked') return (sprint.statusGroups?.['Blocked']?.count || 0) > 0;
    if (filter === 'complete') {
      const pct = sprint.totalPoints ? (sprint.statusGroups?.['Done']?.points || 0) / sprint.totalPoints : 0;
      return pct >= 0.8;
    }
    if (filter === 'active') return (sprint.statusGroups?.['In Progress']?.count || 0) > 0;
    return true;
  });

  return (
    <div style={s.page}>
      <Navbar />
      <main style={s.main}>
        <div style={s.pageHeader}>
          <h1 style={s.pageTitle}>Team Sprint Progress</h1>
          <p style={s.pageSubtitle}>Story points by status across all sprints</p>
        </div>

        {error && <div style={s.error}>{error}</div>}

        {loading ? (
          <div style={s.loader}>
            <p style={s.loaderText}>Loading sprint data...</p>
          </div>
        ) : sprints.length === 0 ? (
          <div style={s.emptyState}>
            <div style={s.emptyIcon}>📂</div>
            <div style={s.emptyTitle}>No sprint data found</div>
            <div style={s.emptyText}>
              Add your <code style={s.emptyCode}>.xlsx</code> sprint files to{' '}
              <code style={s.emptyCode}>backend/data/sprints/</code><br />
              Each sheet in the workbook becomes a sprint card.
            </div>
          </div>
        ) : (
          <>
            {/* Summary metrics */}
            <div style={s.summaryGrid}>
              <div style={s.summaryCard}>
                <div style={s.summaryVal}>{sprints.length}</div>
                <div style={s.summaryLabel}>Sprints loaded</div>
              </div>
              <div style={s.summaryCard}>
                <div style={s.summaryVal}>{totals.stories}</div>
                <div style={s.summaryLabel}>Total stories</div>
              </div>
              <div style={s.summaryCard}>
                <div style={s.summaryVal}>{totals.points}</div>
                <div style={s.summaryLabel}>Total points</div>
              </div>
              <div style={{ ...s.summaryCard }}>
                <div style={{ ...s.summaryVal, color: '#10b981' }}>{overallPct}%</div>
                <div style={s.summaryLabel}>Overall completion</div>
                <div style={s.progressBar}><div style={s.progressFill(overallPct, '#10b981')} /></div>
              </div>
              <div style={s.summaryCard}>
                <div style={{ ...s.summaryVal, color: blockedCount > 0 ? '#ef4444' : '#10b981' }}>{blockedCount}</div>
                <div style={s.summaryLabel}>Blocked stories</div>
              </div>
            </div>

            {/* Overall pie chart */}
            {Object.keys(totals.byStatus).length > 0 && (
              <div style={s.overallChartCard}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#6b7280', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Overall points breakdown
                  </div>
                  <div style={s.chartWrap}>
                    <Pie
                      data={overallChartData}
                      options={{
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                      }}
                    />
                  </div>
                </div>
                <div style={s.overallLegend}>
                  {Object.entries(totals.byStatus).map(([status, data]) => {
                    const color = STATUS_COLORS[status] || '#8b5cf6';
                    const pct = totals.points ? Math.round(data.points / totals.points * 100) : 0;
                    return (
                      <div key={status}>
                        <div style={s.legendRow}>
                          <span style={s.legendDot(color)} />
                          <span style={s.legendLabel}>{status}</span>
                          <span style={s.legendPts}>{data.points} pts · {data.count} stories</span>
                          <span style={{ fontSize: 11, color: '#4b5563', minWidth: 32, textAlign: 'right' }}>{pct}%</span>
                        </div>
                        <div style={s.progressBar}><div style={s.progressFill(pct, color)} /></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Filter buttons */}
            <div style={s.filterRow}>
              {[['all','All sprints'], ['active','Active'], ['blocked','Has blockers'], ['complete','≥80% done']].map(([val, label]) => (
                <button key={val} style={s.filterBtn(filter === val)} onClick={() => setFilter(val)}>{label}</button>
              ))}
              <button style={{ ...s.filterBtn(false), marginLeft: 'auto' }} onClick={fetchSprints}>↻ Refresh</button>
            </div>

            <div style={s.sectionTitle}>{filteredSprints.length} sprint{filteredSprints.length !== 1 ? 's' : ''}</div>
            <div style={s.sprintGrid}>
              {filteredSprints.map((sprint, i) => (
                <SprintCard key={`${sprint.sprintName}-${i}`} sprint={sprint} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
