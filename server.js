import http from 'http';
import propertiesHandler from './api/properties.js';
import enquireHandler from './api/enquire.js';

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  
  // Inject res.status and res.json helpers to mimic Vercel environment
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };

  if (parsedUrl.pathname === '/api/properties') {
    propertiesHandler(req, res);
  } else if (parsedUrl.pathname === '/api/enquire') {
    enquireHandler(req, res);
  } else {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Not Found');
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Local mock backend server running at http://localhost:${PORT}`);
});
