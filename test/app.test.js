import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

// A small stand-in for auth-service: "good" is the only valid token
const auth = http.createServer((req, res) => {
  const ok = req.headers.authorization === 'Bearer good';
  res.writeHead(ok ? 200 : 401, { 'content-type': 'application/json' });
  res.end(JSON.stringify(ok ? { user: { id: 'u1', role: 'student' } } : { message: 'Invalid token' }));
});
const { default: app } = await import('../src/app.js');

const listen = (s) => new Promise((ok) => { const srv = s.listen(0, () => ok(srv)); });
let server, url;
before(async () => {
  process.env.AUTH_SERVICE_URL = `http://127.0.0.1:${(await listen(auth)).address().port}`;
  server = await listen(app);
  url = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); auth.close(); });

const call = (path, { token, ...init } = {}) => fetch(url + path, {
  ...init, headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
});

test('health is up without a database, ready is not', async () => {
  assert.equal((await call('/health')).status, 200);
  assert.equal((await call('/ready')).status, 503);
});

test('an unknown URL is a 404', async () => {
  assert.equal((await call('/nope')).status, 404);
});

test('the cart needs a valid token', async () => {
  assert.equal((await call('/api/cart')).status, 401);
  assert.equal((await call('/api/cart', { token: 'bad' })).status, 401);
});

test('quantities that would corrupt the cart are refused', async () => {
  for (const quantity of [0, -3, 1.5, '2']) {
    const res = await call('/api/cart/add', { token: 'good', method: 'POST', body: JSON.stringify({ productId: 'p1', quantity }) });
    assert.equal(res.status, 400, `quantity ${quantity}`);
  }
});

test('a customer cannot list all carts', async () => {
  assert.equal((await call('/api/cart/all', { token: 'good' })).status, 403);
});
