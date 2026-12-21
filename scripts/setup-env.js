import fs from 'node:fs';
import crypto from 'node:crypto';
if (fs.existsSync('.env.local')) { console.log('.env.local already exists; left unchanged.'); process.exit(0); }
const env = fs.readFileSync('.env.example', 'utf8')
  .replace('replace-with-64-random-hex-characters', crypto.randomBytes(32).toString('hex'))
  .replace('choose-a-strong-password', crypto.randomBytes(12).toString('base64url'));
fs.writeFileSync('.env.local', env);
console.log('Created .env.local. Your admin login is in ADMIN_EMAIL / ADMIN_PASSWORD there.');
