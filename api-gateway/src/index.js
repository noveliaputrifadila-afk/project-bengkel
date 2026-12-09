const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const routes = [
  ['/api/auth', process.env.CUSTOMER_SERVICE_URL],
  ['/api/customers', process.env.CUSTOMER_SERVICE_URL],
  ['/api/vehicles', process.env.CUSTOMER_SERVICE_URL],
  ['/api/services', process.env.MANAGEMENT_SERVICE_URL],
  ['/api/service-orders', process.env.MANAGEMENT_SERVICE_URL],
  ['/api/notifications', process.env.NOTIFICATION_SERVICE_URL]
];

app.get('/health', (_req, res) => res.json({ service: 'api-gateway', status: 'ok' }));

app.get('/health/services', async (_req, res) => {
  const targets = {
    'customer-vehicle-service': process.env.CUSTOMER_SERVICE_URL,
    'service-management-service': process.env.MANAGEMENT_SERVICE_URL,
    'notification-service': process.env.NOTIFICATION_SERVICE_URL
  };
  const results = {};
  await Promise.all(
    Object.entries(targets).map(async ([name, url]) => {
      try {
        const r = await axios.get(`${url}/health`, { timeout: 4000 });
        results[name] = { status: r.data?.status || 'ok', httpStatus: r.status };
      } catch (e) {
        results[name] = { status: 'unreachable', error: e.message };
      }
    })
  );
  const allOk = Object.values(results).every(r => r.status === 'ok');
  res.status(allOk ? 200 : 503).json({ gateway: 'ok', services: results });
});

for (const [prefix, target] of routes) {
  app.use(prefix, async (req, res) => {
    try {
      const response = await axios({
        method: req.method,
        url: target + req.originalUrl,
        data: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body,
        headers: {
          'Content-Type': 'application/json',
          ...(req.headers.authorization ? { Authorization: req.headers.authorization } : {})
        },
        timeout: 15000,
        validateStatus: () => true
      });
      if (typeof response.data === 'object' && response.data !== null) {
        return res.status(response.status).json(response.data);
      }
      return res.status(response.status).send(response.data);
    } catch (err) {
      console.error(`[Gateway Error] ${req.method} ${req.originalUrl} -> ${target}: ${err.message}`);
      res.status(502).json({ error: 'BAD_GATEWAY', message: 'Backend service tidak dapat dihubungi.' });
    }
  });
}

app.use((_req, res) => res.status(404).json({ error: 'ROUTE_NOT_FOUND', message: 'Endpoint tidak ditemukan.' }));

app.listen(process.env.PORT || 3000, () => console.log('API Gateway berjalan.'));
