import dns from 'node:dns';
import mongoose from 'mongoose';

// Some networks/routers refuse the SRV lookups that "mongodb+srv://" needs.
// If the default resolver fails, retry once through public DNS.
async function ensureSrvResolves(uri) {
  const m = /^mongodb\+srv:\/\/(?:[^@/]*@)?([^/?]+)/.exec(uri);
  if (!m) return;
  try {
    await dns.promises.resolveSrv(`_mongodb._tcp.${m[1]}`);
  } catch {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set. Run "npm run setup" first.');
  globalThis._mongo ??= ensureSrvResolves(uri)
    .then(() => mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
      // Addresses copied from Atlas/Vercel often omit the database name.
      ...(/^mongodb(\+srv)?:\/\/[^/]+\/[^?]/.test(uri) ? {} : { dbName: 'saree-store' }),
    }))
    .catch((e) => {
      globalThis._mongo = undefined;
      throw e;
    });
  return globalThis._mongo;
}
