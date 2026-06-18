const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function main() {
  const url = 'postgresql://postgres:1234@127.0.0.1:5432/qubra';
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    console.log('Connected to qubra database.');

    const sqlPath = path.resolve(__dirname, '../../packages/db/setup_extensions.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Applying SQL extensions...');
    await client.query(sql);
    console.log('Extensions applied successfully!');
    
    await client.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main().catch(err => console.error(err));
