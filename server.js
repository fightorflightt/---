// server.js — 🟠 服务员
// 跑起来：node server.js
// 然后浏览器打开 http://localhost:3000

const http = require('http');
const fs   = require('fs');
const path = require('path');

// 读取数据文件（🟢 仓库）
function readData() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf-8'));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  const data = readData();

  // ---- 🔵 API 菜单 ----

  // GET /api/sales?month=2026-06 → 返回某月销售额、订单数、佣金
  if (url.pathname === '/api/sales' && req.method === 'GET') {
    const month = url.searchParams.get('month') || '2026-06';
    const m = data.monthly.find(d => d.month === month);
    if (!m) { res.writeHead(404); return res.end('Not found'); }

    // 算环比：本月 vs 上月
    const prevMonth = getPrevMonth(month);
    const prev = data.monthly.find(d => d.month === prevMonth);
    const growth = prev ? Math.round((m.sales - prev.sales) / prev.sales * 100) : 0;

    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ month: m.month, sales: m.sales, orders: m.orders, commission: m.commission, growth }));
  }

  // GET /api/sales/trend → 返回近12个月的销售趋势
  if (url.pathname === '/api/sales/trend' && req.method === 'GET') {
    const trend = data.monthly.map(d => ({ month: d.month, sales: d.sales }));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ trend }));
  }

  // GET /api/orders → 返回最近订单列表
  if (url.pathname === '/api/orders' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ orders: data.orders }));
  }

  // ---- 🟡 静态文件（前端页面） ----
  let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
  const fullPath = path.join(__dirname, filePath);
  const ext = path.extname(fullPath);
  const mimeTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

  if (fs.existsSync(fullPath)) {
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' });
    return res.end(fs.readFileSync(fullPath));
  }

  res.writeHead(404);
  res.end('Not found');
});

function getPrevMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

server.listen(3000, () => {
  console.log('🟠 服务员已上岗：http://localhost:3000');
  console.log('🔵 API 菜单：');
  console.log('   GET /api/sales?month=2026-06  →  月销售额 + 环比');
  console.log('   GET /api/sales/trend           →  12个月趋势');
  console.log('   GET /api/orders                →  最近订单');
  console.log('🟢 仓库：data.json');
});
