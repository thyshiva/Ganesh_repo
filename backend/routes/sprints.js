const express = require('express');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const SPRINTS_DIR = path.join(__dirname, '../data/sprints');

// Helper: parse a single .xlsx file into sprint data
function parseSprintFile(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sprints = [];

  workbook.SheetNames.forEach(sheetName => {
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    if (!rows.length) return;

    // Normalize column names (case-insensitive, trim spaces)
    const stories = rows.map(row => {
      const get = (...keys) => {
        for (const k of keys) {
          const found = Object.keys(row).find(rk => rk.trim().toLowerCase() === k.toLowerCase());
          if (found !== undefined) return String(row[found] || '').trim();
        }
        return '';
      };

      return {
        key: get('key', 'issue key', 'id'),
        summary: get('summary', 'title', 'name', 'description'),
        status: get('status') || 'To Do',
        assignee: get('assignee', 'assigned to', 'owner') || 'Unassigned',
        points: parseFloat(get('story points', 'points', 'sp', 'estimate')) || 0,
        dueDate: get('due date', 'duedate', 'due') || '',
        priority: get('priority') || 'Medium',
        epic: get('epic', 'epic link', 'epic name') || '',
      };
    }).filter(s => s.key || s.summary);

    // Compute sprint-level stats
    const totalPoints = stories.reduce((a, s) => a + s.points, 0);
    const statusGroups = {};
    stories.forEach(s => {
      const st = s.status || 'To Do';
      if (!statusGroups[st]) statusGroups[st] = { count: 0, points: 0 };
      statusGroups[st].count++;
      statusGroups[st].points += s.points;
    });

    sprints.push({
      sprintName: sheetName,
      fileName: path.basename(filePath),
      totalStories: stories.length,
      totalPoints,
      statusGroups,
      stories,
    });
  });

  return sprints;
}

// GET /api/sprints — list all sprints from all .xlsx files
router.get('/', (req, res) => {
  try {
    if (!fs.existsSync(SPRINTS_DIR)) {
      fs.mkdirSync(SPRINTS_DIR, { recursive: true });
      return res.json({ sprints: [], message: 'No sprint files found. Add .xlsx files to backend/data/sprints/' });
    }

    const files = fs.readdirSync(SPRINTS_DIR).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));

    if (!files.length) {
      return res.json({ sprints: [], message: 'No .xlsx files found in data/sprints/' });
    }

    const allSprints = [];
    const errors = [];

    files.forEach(file => {
      try {
        const parsed = parseSprintFile(path.join(SPRINTS_DIR, file));
        allSprints.push(...parsed);
      } catch (err) {
        errors.push({ file, error: err.message });
      }
    });

    res.json({ sprints: allSprints, errors: errors.length ? errors : undefined });
  } catch (err) {
    console.error('Error reading sprints:', err);
    res.status(500).json({ error: 'Failed to read sprint data.', detail: err.message });
  }
});

// GET /api/sprints/:sprintName — get a specific sprint's stories
router.get('/:sprintName', (req, res) => {
  try {
    const files = fs.readdirSync(SPRINTS_DIR).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));
    for (const file of files) {
      const parsed = parseSprintFile(path.join(SPRINTS_DIR, file));
      const found = parsed.find(s => s.sprintName === decodeURIComponent(req.params.sprintName));
      if (found) return res.json(found);
    }
    res.status(404).json({ error: 'Sprint not found.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to read sprint.', detail: err.message });
  }
});

// GET /api/sprints/files/list — list available .xlsx files
router.get('/files/list', (req, res) => {
  try {
    const files = fs.existsSync(SPRINTS_DIR)
      ? fs.readdirSync(SPRINTS_DIR).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'))
      : [];
    res.json({ files, directory: SPRINTS_DIR });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
