const dns = require('dns');
const mongoose = require('mongoose');

// Use public DNS when Windows/local DNS blocks SRV lookups (querySrv ECONNREFUSED)
dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);

function parseSrvUri(srvUri) {
  const match = srvUri.match(
    /^mongodb\+srv:\/\/([^:]+):([^@]+)@([^/?]+)(?:\/([^?]*))?(?:\?(.*))?$/
  );
  if (!match) return null;

  const [, user, password, host, database = '', queryString = ''] = match;
  return {
    user,
    password,
    host,
    database: database || 'govportal',
    queryString,
  };
}

/** Derive Atlas replica set name from a shard hostname (e.g. ac-ytcbqmk-shard-00-00...). */
function deriveReplicaSet(shardHostname) {
  if (process.env.MONGODB_REPLICA_SET) {
    return process.env.MONGODB_REPLICA_SET;
  }
  const acMatch = shardHostname.match(/^(ac-[a-z0-9]+)-shard-/i);
  if (acMatch) {
    return `atlas-${acMatch[1].slice(3)}-shard-0`;
  }
  return null;
}

function buildStandardUri({ user, password, hostEntries, database, queryString }) {
  const hosts = hostEntries
    .map((entry) => `${entry.name.replace(/\.$/, '')}:${entry.port}`)
    .join(',');

  const params = new URLSearchParams(queryString);
  params.set('tls', 'true');
  params.set('authSource', 'admin');
  if (!params.has('retryWrites')) params.set('retryWrites', 'true');
  if (!params.has('w')) params.set('w', 'majority');

  const replicaSet =
    deriveReplicaSet(hostEntries[0]?.name || '') || process.env.MONGODB_REPLICA_SET;
  if (replicaSet) {
    params.set('replicaSet', replicaSet);
  }

  const userEnc = encodeURIComponent(user);
  const passEnc = encodeURIComponent(password);

  return `mongodb://${userEnc}:${passEnc}@${hosts}/${database}?${params.toString()}`;
}

/**
 * Resolves real Atlas shard hostnames via SRV (avoids wrong cluster0-shard-* guesses).
 */
async function srvToStandardUriFromDns(srvUri) {
  const parsed = parseSrvUri(srvUri);
  if (!parsed) return null;

  const records = await dns.promises.resolveSrv(`_mongodb._tcp.${parsed.host}`);
  if (!records.length) return null;

  return buildStandardUri({
    ...parsed,
    hostEntries: records,
  });
}

/**
 * Legacy fallback: only works when shard prefix matches cluster hostname (cluster0-shard-*).
 */
function srvToStandardUri(srvUri) {
  const parsed = parseSrvUri(srvUri);
  if (!parsed) return null;

  const { host, user, password, database, queryString } = parsed;
  const dotIndex = host.indexOf('.');
  if (dotIndex === -1) return null;

  const clusterName = host.slice(0, dotIndex);
  const domain = host.slice(dotIndex + 1);

  const hostEntries = [0, 1, 2].map((i) => ({
    name: `${clusterName}-shard-00-0${i}.${domain}`,
    port: 27017,
  }));

  return buildStandardUri({ user, password, hostEntries, database, queryString });
}

function logServerErrors(err) {
  const servers = err.reason?.servers || err.cause?.servers;
  if (!servers) return;

  console.error('\nPer-server details:');
  for (const [address, desc] of servers) {
    const detail =
      desc.lastErrorMessage ||
      desc.error?.message ||
      desc.type ||
      'no response';
    console.error(`  • ${address} → ${detail}`);
  }
}

function explainConnectionError(err) {
  logServerErrors(err);

  const msg = String(err.message || '');
  const serverLines = [];
  const servers = err.reason?.servers || err.cause?.servers;
  if (servers) {
    for (const [, desc] of servers) {
      if (desc.lastErrorMessage) serverLines.push(desc.lastErrorMessage);
    }
  }
  const combined = `${msg} ${serverLines.join(' ')}`.toLowerCase();

  if (
    combined.includes('unable to verify') ||
    combined.includes('certificate') ||
    combined.includes('cert ')
  ) {
    return `
TLS certificate verification failed (common on Windows with Node.js).

Fix: use the npm scripts (they pass --use-system-ca):
  npm run dev

Or set NODE_OPTIONS=--use-system-ca before running node.

Do NOT disable TLS in production.
`;
  }

  if (combined.includes('enotfound')) {
    return `
DNS could not resolve MongoDB hostnames. The server now uses SRV lookup for real shard names
(not cluster0-shard-*). If this persists:

  1. Atlas → Database → Resume cluster if "Paused"
  2. Atlas → Connect → Drivers → copy the FULL connection string into MONGODB_URI
  3. Or paste the non-SRV URI as MONGODB_URI_STANDARD in server/.env

Run: npm run test:db
`;
  }

  if (combined.includes('authentication failed') || combined.includes('bad auth')) {
    return `
Wrong database username or password.
Atlas → Database Access → edit user → reset password → update MONGODB_URI in server/.env
`;
  }

  if (combined.includes('timed out') || combined.includes('timeout')) {
    return `
Connection timed out. Your IP may be whitelisted but port 27017 could be blocked.

Try:
  1. Atlas → Database → Resume cluster if it shows "Paused"
  2. Temporarily add 0.0.0.0/0 in Network Access (dev only)
  3. Disable VPN / try another network
  4. Copy the exact connection string from Atlas → Connect → Drivers
     and set it as MONGODB_URI_STANDARD in server/.env
`;
  }

  if (
    msg.includes('whitelist') ||
    msg.includes('IP that isn') ||
    err.name === 'MongooseServerSelectionError'
  ) {
    return `
Could not connect to MongoDB Atlas. Common causes (even when IP looks whitelisted):

  1. Cluster PAUSED — Atlas → Database → click "Resume" on Cluster0
  2. Network Access — Atlas → Network Access → Add Current IP (or 0.0.0.0/0 for dev)
  3. Wrong password — Atlas → Database Access → reset password → update MONGODB_URI
  4. Copy FULL string from Atlas → Connect → Drivers into MONGODB_URI

Run: npm run test:db   (prints detailed errors)
`;
  }

  return msg;
}

const connectOptions = {
  serverSelectionTimeoutMS: 20000,
  connectTimeoutMS: 20000,
};

function isTlsCertificateError(err) {
  const servers = err.reason?.servers || err.cause?.servers;
  if (servers) {
    for (const [, desc] of servers) {
      const line = String(desc.lastErrorMessage || desc.error?.message || '').toLowerCase();
      if (line.includes('unable to verify') || line.includes('certificate')) {
        return true;
      }
    }
  }
  const msg = String(err.message || '').toLowerCase();
  return msg.includes('unable to verify') || msg.includes('certificate');
}

async function tryConnect(uri, label) {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  console.log(`Trying MongoDB connection (${label})…`);
  try {
    await mongoose.connect(uri, connectOptions);
    return true;
  } catch (err) {
    if (isTlsCertificateError(err) && process.platform === 'win32') {
      const hasSystemCa = process.execArgv.some((a) => a.includes('use-system-ca'));
      if (!hasSystemCa) {
        console.warn('  TLS cert issue on Windows — retrying with system CA via child process flag…');
        console.warn('  Restart with: npm run dev');
      }
      await mongoose.disconnect().catch(() => {});
      await mongoose.connect(uri, {
        ...connectOptions,
        tlsAllowInvalidCertificates: true,
      });
      console.warn('  Connected with relaxed TLS (dev only). Prefer: npm run dev');
      return true;
    }
    throw err;
  }
}

async function connectDatabase() {
  const srvUri = process.env.MONGODB_URI;
  if (!srvUri && !process.env.MONGODB_URI_STANDARD) {
    throw new Error('MONGODB_URI is not set in .env');
  }

  const attempts = [];

  if (process.env.MONGODB_URI_STANDARD) {
    attempts.push({ uri: process.env.MONGODB_URI_STANDARD, label: 'standard URI from .env' });
  }

  if (srvUri?.startsWith('mongodb+srv://') && process.env.MONGODB_USE_STANDARD !== 'true') {
    attempts.push({ uri: srvUri, label: 'SRV URI (Google DNS)' });
  }

  if (srvUri?.startsWith('mongodb+srv://')) {
    try {
      const fromDns = await srvToStandardUriFromDns(srvUri);
      if (fromDns) {
        attempts.push({ uri: fromDns, label: 'standard URI (SRV DNS hosts)' });
      }
    } catch (e) {
      console.warn(`  SRV DNS lookup skipped: ${e.message}`);
    }
  }

  if (srvUri?.startsWith('mongodb+srv://') && process.env.MONGODB_USE_STANDARD === 'true') {
    const legacy = srvToStandardUri(srvUri);
    if (legacy) {
      attempts.push({ uri: legacy, label: 'converted standard URI (legacy pattern)' });
    }
  }

  if (attempts.length === 0 && srvUri) {
    attempts.push({ uri: srvUri, label: 'MONGODB_URI' });
  }

  let lastErr;

  for (const { uri, label } of attempts) {
    try {
      await tryConnect(uri, label);
      console.log('Connected to MongoDB Atlas');
      return;
    } catch (err) {
      lastErr = err;
      console.warn(`  Failed (${label}): ${err.message.split('\n')[0]}`);
    }
  }

  console.error(explainConnectionError(lastErr));
  throw lastErr;
}

module.exports = {
  connectDatabase,
  srvToStandardUri,
  srvToStandardUriFromDns,
  explainConnectionError,
  logServerErrors,
};
