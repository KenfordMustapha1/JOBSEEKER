require('dotenv').config();
const dns = require('dns');
const mongoose = require('mongoose');
const {
  connectDatabase,
  srvToStandardUriFromDns,
  logServerErrors,
} = require('../config/database');

async function main() {
  console.log('MongoDB connection test\n');
  console.log('System DNS servers:', dns.getServers().join(', ') || '(default)');

  const srv = process.env.MONGODB_URI || '';
  if (srv.startsWith('mongodb+srv://')) {
    const host = srv.match(/@([^/?]+)/)?.[1];
    if (host) {
      try {
        const records = await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
        console.log(`SRV lookup OK (${records.length} records) via Google DNS`);
      } catch (e) {
        console.log(`SRV lookup failed: ${e.message}`);
        const std = await srvToStandardUriFromDns(srv);
        if (std) console.log('Fallback standard URI (from SRV DNS) is available');
      }
    }
  }

  console.log('');
  try {
    await connectDatabase();
    console.log('\nSUCCESS — database is reachable.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    logServerErrors(err);
    process.exit(1);
  }
}

main();
