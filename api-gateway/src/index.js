const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
app.use(cors());
app.use(express.json());
const routes = [
  ['/api/auth', process.env.CUSTOMER_SERVICE_URL],
  ['/api/customers', process.env.CUSTOMER_SERVICE_URL],
  ['/api/vehicles', process.env.CUSTOMER_SERVICE_URL],
  ['/api/services', process.env.MANAGEMENT_SERVICE_URL],
  ['/api/service-orders', process.env.MANAGEMENT_SERVICE_URL],
  ['/api/notifications', process.env.NOTIFICATION_SERVICE_URL]
];
app.get('/health', (_req,res)=>res.json({service:'api-gateway',status:'ok'}));
for (const [prefix,target] of routes) {
  app.use(prefix, async (req,res) => {
    try {
      const response = await axios({
        method:req.method,
        url:target + req.originalUrl,
        data:['GET','HEAD'].includes(req.method) ? undefined : req.body,
        headers:{'Content-Type':'application/json', ...(req.headers.authorization ? {Authorization:req.headers.authorization}: {})},
        timeout:15000, validateStatus:()=>true
      });
      res.status(response.status).json(response.data);
    } catch (err) {
      res.status(502).json({error:'BAD_GATEWAY',message:'Backend service tidak dapat dihubungi.'});
    }
  });
}
app.use((_req,res)=>res.status(404).json({error:'ROUTE_NOT_FOUND'}));
app.listen(process.env.PORT||3000,()=>console.log('API Gateway berjalan.'));
