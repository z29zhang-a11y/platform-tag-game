const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const types = {
  'index.html': 'text/html; charset=utf-8',
  'app.js': 'text/javascript; charset=utf-8',
  'styles.css': 'text/css; charset=utf-8',
  'style.css': 'text/css; charset=utf-8',
};

http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (pathname === '/party') {
    response.writeHead(302, { Location: '/party/' }).end();
    return;
  }
  const party = pathname.startsWith('/party/');
  const file = pathname.slice(party ? 7 : 1) || 'index.html';
  if (!Object.hasOwn(types, file)) {
    response.writeHead(404).end('Not found');
    return;
  }
  const game = party ? 'deepcut-party' : 'deepcut';
  fs.readFile(path.join(__dirname, 'sites', game, 'dist', file), (error, data) => {
    if (error) return response.writeHead(404).end('Not found');
    response.writeHead(200, { 'Content-Type': types[file] }).end(data);
  });
}).listen(8080, '127.0.0.1', () => {
  console.log('Solo: http://localhost:8080');
  console.log('Party: http://localhost:8080/party');
});
