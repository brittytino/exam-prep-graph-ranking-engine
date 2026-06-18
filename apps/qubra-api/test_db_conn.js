const { Client } = require('pg');

async function testConnection(url) {
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    console.log(`SUCCESS: Connected to ${url}`);
    const res = await client.query('SELECT current_database(), current_user');
    console.log('Details:', res.rows[0]);
    await client.end();
    return true;
  } catch (err) {
    // console.log(`FAILED: ${url} - ${err.message}`);
    return false;
  }
}

async function main() {
  const users = ['postgres', 'sathe', 'root', 'qubra', 'ranko'];
  const passwords = ['', 'postgres', 'password', 'root', 'admin', '1234', '123456', '12345678', 'Zmc3fIaLRebOmK3MvZUhzCaI0UO1nO'];
  const dbs = ['postgres', 'qubra', 'ranko', 'onlyoffice'];

  for (const user of users) {
    for (const pw of passwords) {
      for (const db of dbs) {
        const url = pw
          ? `postgresql://${user}:${encodeURIComponent(pw)}@127.0.0.1:5432/${db}`
          : `postgresql://${user}@127.0.0.1:5432/${db}`;
        if (await testConnection(url)) {
          console.log('=== FOUND WORKING CONNECTION:', url);
          return;
        }
      }
    }
  }
  console.log('No default connections succeeded.');
}

main().catch(err => console.error(err));
