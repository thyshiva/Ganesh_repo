const express = require('express');
const axios = require('axios');
const router = express.Router();

// Fetch OAuth2 token from Azure AD for SharePoint access
async function getSharePointToken() {
  const { SHAREPOINT_TENANT_ID, SHAREPOINT_CLIENT_ID, SHAREPOINT_CLIENT_SECRET } = process.env;

  if (!SHAREPOINT_TENANT_ID || !SHAREPOINT_CLIENT_ID || !SHAREPOINT_CLIENT_SECRET) {
    throw new Error('SharePoint credentials not configured. Set SHAREPOINT_TENANT_ID, SHAREPOINT_CLIENT_ID, SHAREPOINT_CLIENT_SECRET in .env');
  }

  const tokenUrl = `https://login.microsoftonline.com/${SHAREPOINT_TENANT_ID}/oauth2/v2.0/token`;

  const params = new URLSearchParams({
    client_id: SHAREPOINT_CLIENT_ID,
    client_secret: SHAREPOINT_CLIENT_SECRET,
    scope: 'https://graph.microsoft.com/.default',
    grant_type: 'client_credentials',
  });

  const response = await axios.post(tokenUrl, params.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  return response.data.access_token;
}

// Build Microsoft Graph API URL for SharePoint file
function buildGraphUrl(siteUrl, filePath) {
  // Extract hostname and site path from full SharePoint URL
  // e.g. https://contoso.sharepoint.com/sites/mysite
  const url = new URL(siteUrl);
  const hostname = url.hostname; // contoso.sharepoint.com
  const sitePath = url.pathname; // /sites/mysite

  // Graph endpoint: /sites/{hostname}:{sitePath}:/drives/root:{filePath}:/content
  return `https://graph.microsoft.com/v1.0/sites/${hostname}:${sitePath}:/drives/root:${filePath}:/content`;
}

// GET /api/report/info — returns report metadata (no download)
router.get('/info', async (req, res) => {
  const configured = !!(
    process.env.SHAREPOINT_SITE_URL &&
    process.env.SHAREPOINT_REPORT_PATH &&
    process.env.SHAREPOINT_CLIENT_ID
  );

  res.json({
    configured,
    siteUrl: process.env.SHAREPOINT_SITE_URL || null,
    reportPath: process.env.SHAREPOINT_REPORT_PATH || null,
    format: 'pptx',
    message: configured
      ? 'SharePoint configured. Use /api/report/download to fetch the file.'
      : 'SharePoint not yet configured. Update .env with SHAREPOINT_* variables.',
  });
});

// GET /api/report/download — stream the .pptx from SharePoint
router.get('/download', async (req, res) => {
  const { SHAREPOINT_SITE_URL, SHAREPOINT_REPORT_PATH } = process.env;

  if (!SHAREPOINT_SITE_URL || !SHAREPOINT_REPORT_PATH) {
    return res.status(503).json({
      error: 'SharePoint not configured.',
      message: 'Set SHAREPOINT_SITE_URL and SHAREPOINT_REPORT_PATH in your .env file.',
      placeholder: true,
    });
  }

  try {
    const token = await getSharePointToken();
    const graphUrl = buildGraphUrl(SHAREPOINT_SITE_URL, SHAREPOINT_REPORT_PATH);

    const fileResponse = await axios.get(graphUrl, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: 'stream',
    });

    const fileName = SHAREPOINT_REPORT_PATH.split('/').pop() || 'status-report.pptx';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);

    fileResponse.data.pipe(res);
  } catch (err) {
    console.error('SharePoint fetch error:', err.message);
    const status = err.response?.status || 500;
    res.status(status).json({
      error: 'Failed to fetch report from SharePoint.',
      detail: err.response?.data || err.message,
    });
  }
});

module.exports = router;
