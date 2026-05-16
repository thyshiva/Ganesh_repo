import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const STATUS_COLORS = {
  'Done':        { bg: '#10b981', border: '#059669' },
  'In Progress': { bg: '#6366f1', border: '#4f46e5' },
  'To Do':       { bg: '#374151', border: '#4b5563' },
  'Blocked':     { bg: '#ef4444', border: '#dc2626' },
};

const DEFAULT_COLOR = { bg: '#8b5cf6', border: '#7c3aed' };

function getColor(status) {
  return STATUS_COLORS[status] || DEFAULT_COLOR;
}

const s = {
  card: {
    background: '#161820',
    border: '1px solid #1e2130',
    borderRadius: 14,
    padding: '20px 22px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' },
  sprintName: { fontSize: 15, fontWeight: 600, color: '#e8e9ed', letterSpacing: '-0.01em' },
  fileName: { fontSize: 11, color: '#4b5563', marginTop: 2, fontFamily: "'DM Mono', monospace" },
  badge: (color) => ({
    fontSize: 11, padding: '3px 8px', borderRadius: 20,
    background: color + '22', color,
    fontWeight: 500, flexShrink: 0,
  }),
  statsRow: { display: 'flex', gap: 12 },
  stat: {
    flex: 1, background: '#0f1117', borderRadius: 8, padding: '10px 12px',
  },
  statVal: { fontSize: 20, fontWeight: 600, color: '#e8e9ed', lineHeight: 1 },
  statLabel: { fontSize: 11, color: '#4b5563', marginTop: 4 },
  chartWrap: { display: 'flex', gap: 16, alignItems: 'center' },
  pieWrap: { width: 120, height: 120, flexShrink: 0 },
  legend: { flex: 1, display: 'flex', flexDirection: 'column', gap: 6 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 7, fontSize: 12 },
  legendDot: (color) => ({ width: 8, height: 8, borderRadius: 2, background: color, flexShrink: 0 }),
  legendLabel: { color: '#9ca3af', flex: 1 },
  legendVal: { color: '#e8e9ed', fontWeight: 500, fontFamily: "'DM Mono', monospace", fontSize: 11 },
  storiesToggle: {
    fontSize: 12, color: '#6366f1', background: 'none', border: 'none',
    cursor: 'pointer', padding: 0, textAlign: 'left',
  },
  storyList: { marginTop: 4, display: 'flex', flexDirection: 'column', gap: 4 },
  storyRow: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: '#0f1117', borderRadius: 6, padding: '6px 10px', fontSize: 12,
  },
  storyKey: { color: '#6366f1', fontFamily: "'DM Mono', monospace", fontSize: 11, flexShrink: 0 },
  storySummary: { color: '#9ca3af', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  storyPts: { color: '#6b7280', fontSize: 11, flexShrink: 0 },
};

function HealthBadge({ sprint }) {
  const blocked = sprint.statusGroups?.['Blocked']?.count || 0;
  const done = sprint.statusGroups?.['Done']?.points || 0;
  const total = sprint.totalPoints || 1;
  const pct = Math.round(done / total * 100);
  if (blocked > 0) return <span style={s.badge('#ef4444')}>⚠ Blocked</span>;
  if (pct >= 80) return <span style={s.badge('#10b981')}>✓ On track</span>;
  if (pct >= 40) return <span style={s.badge('#f59e0b')}>~ In progress</span>;
  return <span style={s.badge('#6b7280')}>○ Early</span>;
}

export default function SprintCard({ sprint }) {
  const [expanded, setExpanded] = useState(false);

  const groups = sprint.statusGroups || {};
  const labels = Object.keys(groups);
  const pointsData = labels.map(l => groups[l].points);
  const bgColors = labels.map(l => getColor(l).bg);
  const borderColors = labels.map(l => getColor(l).border);

  const donePoints = groups['Done']?.points || 0;
  const completionPct = sprint.totalPoints ? Math.round(donePoints / sprint.totalPoints * 100) : 0;

  const chartData = {
    labels,
    datasets: [{ data: pointsData, backgroundColor: bgColors, borderColor: borderColors, borderWidth: 1.5 }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => ` ${ctx.label}: ${ctx.raw} pts (${Math.round(ctx.raw / sprint.totalPoints * 100)}%)`,
        },
      },
    },
  };

  return (
    <div style={s.card}>
      <div style={s.header}>
        <div>
          <div style={s.sprintName}>{sprint.sprintName}</div>
          <div style={s.fileName}>{sprint.fileName}</div>
        </div>
        <HealthBadge sprint={sprint} />
      </div>

      <div style={s.statsRow}>
        <div style={s.stat}>
          <div style={s.statVal}>{sprint.totalPoints}</div>
          <div style={s.statLabel}>Total pts</div>
        </div>
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: '#10b981' }}>{donePoints}</div>
          <div style={s.statLabel}>Completed</div>
        </div>
        <div style={s.stat}>
          <div style={{ ...s.statVal, color: '#6366f1' }}>{completionPct}%</div>
          <div style={s.statLabel}>Progress</div>
        </div>
        <div style={s.stat}>
          <div style={s.statVal}>{sprint.totalStories}</div>
          <div style={s.statLabel}>Stories</div>
        </div>
      </div>

      {labels.length > 0 && (
        <div style={s.chartWrap}>
          <div style={s.pieWrap}>
            <Pie data={chartData} options={chartOptions} />
          </div>
          <div style={s.legend}>
            {labels.map(label => (
              <div key={label} style={s.legendItem}>
                <span style={s.legendDot(getColor(label).bg)} />
                <span style={s.legendLabel}>{label}</span>
                <span style={s.legendVal}>{groups[label].points}pts / {groups[label].count} stories</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {sprint.stories?.length > 0 && (
        <>
          <button style={s.storiesToggle} onClick={() => setExpanded(e => !e)}>
            {expanded ? '▲ Hide stories' : `▼ Show ${sprint.stories.length} stories`}
          </button>
          {expanded && (
            <div style={s.storyList}>
              {sprint.stories.map((story, i) => (
                <div key={i} style={s.storyRow}>
                  <span style={s.storyKey}>{story.key || '—'}</span>
                  <span style={s.storySummary}>{story.summary}</span>
                  <span style={{
                    ...s.badge(getColor(story.status).bg),
                    fontSize: 10, padding: '2px 6px',
                  }}>{story.status}</span>
                  <span style={s.storyPts}>{story.points || 0}pt</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// useState import needed in SprintCard
import { useState } from 'react';
