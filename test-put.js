const http = require('http');
const req = http.request({
  hostname: 'localhost',
  port: 5001,
  path: '/api/notifications/read-all',
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'x-auth-token': 'guest'
  }
}, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('HTTP', res.statusCode, data));
});
req.write('{}');
req.end();
