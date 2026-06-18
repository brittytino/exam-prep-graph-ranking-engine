const { Client } = require('pg');

async function main() {
  const url = 'postgresql://postgres:1234@127.0.0.1:5432/postgres';
  const client = new Client({ connectionString: url });
  try {
    await client.connect();
    const res = await client.query("SELECT name, default_version, installed_version FROM pg_available_extensions WHERE name IN ('vector', 'pg_trgm', 'unaccent')");
    console.log('Available Extensions:', res.rows);
    await client.end();
  } catch (err) {
    console.error('Error:', err.message);
  }
}

main().catch(err => console.error(err));
