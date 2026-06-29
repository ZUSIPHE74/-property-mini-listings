export default function handler(req, res) {
  // CORS headers for local/cross-origin calls
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    res.end();
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        
        // Basic validation
        if (!data.propertyId || !data.name || !data.email || !data.message) {
          res.statusCode = 400;
          res.json({ error: 'Please fill in all required fields (name, email, message).' });
          return;
        }

        console.log(`Enquiry received for Property ID ${data.propertyId}:`, data);
        
        res.statusCode = 201;
        res.json({ success: true, message: 'Your enquiry has been submitted successfully!' });
      } catch (err) {
        res.statusCode = 400;
        res.json({ error: 'Invalid JSON request body.' });
      }
    });
  } else {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Method Not Allowed');
  }
}
