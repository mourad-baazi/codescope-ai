import crypto from 'crypto';

/**
 * Verify GitHub webhook signature
 * @param {Buffer} payload - Raw request body
 * @param {string} signature - GitHub signature from header
 * @param {string} secret - Webhook secret
 * @returns {boolean} - True if signature is valid
 */
export function verifyGitHubSignature(payload, signature, secret) {
  if (!signature || !secret) {
    console.error('Missing signature or secret');
    return false;
  }

  // GitHub sends signature as "sha256=<hash>"
  const signatureParts = signature.split('=');
  if (signatureParts.length !== 2 || signatureParts[0] !== 'sha256') {
    console.error('Invalid signature format');
    return false;
  }

  const hash = signatureParts[1];
  
  // Calculate expected signature
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(payload);
  const expectedHash = hmac.digest('hex');

  // Use timing-safe comparison
  try {
    return crypto.timingSafeEqual(
      Buffer.from(hash, 'hex'),
      Buffer.from(expectedHash, 'hex')
    );
  } catch (error) {
    console.error('Signature comparison failed:', error.message);
    return false;
  }
}

/**
 * Middleware to verify GitHub webhook signature
 */
export function verifyWebhookMiddleware(req, res, next) {
  const signature = req.headers['x-hub-signature-256'];
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  const event = req.headers['x-github-event'];

  console.log('🔐 Webhook verification started');
  console.log('   Event:', event);

  // Body should already be parsed by express.json()
  // If it's wrapped in a 'payload' key (form-encoded), unwrap and parse it
  if (req.body && req.body.payload && typeof req.body.payload === 'string') {
    console.log('📦 Unwrapping payload from form-encoded data');
    try {
      req.body = JSON.parse(req.body.payload);
    } catch (error) {
      console.error('❌ Failed to parse payload JSON:', error.message);
      return res.status(400).json({ error: 'Invalid payload JSON' });
    }
  } else if (req.body && req.body.payload && !req.body.action) {
    req.body = req.body.payload;
  }

  if (!secret) {
    console.error('❌ GITHUB_WEBHOOK_SECRET not configured');
    return res.status(500).json({ error: 'Webhook secret not configured' });
  }

  if (!signature) {
    console.error('❌ No signature header from GitHub');
    return res.status(401).json({ error: 'Missing signature' });
  }

  // Use rawBody captured by express.json verify callback
  const payload = req.rawBody || Buffer.from(JSON.stringify(req.body));
  
  console.log('   Payload type:', payload.constructor.name);
  console.log('   Payload length:', payload.length);
  
  const isValid = verifyGitHubSignature(payload, signature, secret);

  if (!isValid) {
    console.error('❌ Invalid webhook signature');
    console.error('   Expected secret length:', secret.length);
    console.error('   Signature:', signature.substring(0, 20) + '...');
    return res.status(401).json({ error: 'Invalid signature' });
  }

  console.log('✅ Webhook signature verified');
  // Body is already parsed by express.json, just continue
  next();
}
