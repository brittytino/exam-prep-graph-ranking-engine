const { Client } = require('pg');

async function main() {
  const adminUrl = 'postgresql://postgres:1234@127.0.0.1:5432/postgres';
  const client = new Client({ connectionString: adminUrl });
  try {
    await client.connect();
    console.log('Connected to admin database.');
    
    // Disconnect any active connections to qubra
    console.log('Disconnecting active sessions...');
    await client.query(`
      SELECT pg_terminate_backend(pg_stat_activity.pid)
      FROM pg_stat_activity
      WHERE pg_stat_activity.datname = 'qubra'
        AND pid <> pg_backend_pid()
    `);
    
    // Drop database if exists
    console.log('Dropping database "qubra"...');
    await client.query('DROP DATABASE IF EXISTS qubra');
    
    // Create database
    console.log('Creating database "qubra"...');
    await client.query('CREATE DATABASE qubra');
    console.log('Database "qubra" created successfully.');
    
    await client.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main().catch(err => console.error(err));
