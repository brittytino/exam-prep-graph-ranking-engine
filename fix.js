const fs = require('fs');

let compose = fs.readFileSync('docker-compose.dev.yml', 'utf8');

// Fix qubra-web dockerfile
compose = compose.replace(
  `  qubra-web:\n    build:\n      context: .\n      dockerfile: ./apps/qubra-api/Dockerfile.dev`,
  `  qubra-web:\n    build:\n      context: .\n      dockerfile: ./apps/qubra-web/Dockerfile.dev`
);

// Fix volumes
compose = compose.replace(/- \.\/apps\/qubra-api:\/app/g, '- .:/app');
compose = compose.replace(/- \.\/apps\/qubra-web:\/app/g, '- .:/app');

// Add working_dir to qubra-api
compose = compose.replace(
  `    container_name: qubra-api-dev\n    restart: unless-stopped`,
  `    container_name: qubra-api-dev\n    restart: unless-stopped\n    working_dir: /app/apps/qubra-api`
);

// Add working_dir to qubra-worker
compose = compose.replace(
  `    container_name: qubra-worker-dev\n    restart: unless-stopped`,
  `    container_name: qubra-worker-dev\n    restart: unless-stopped\n    working_dir: /app/apps/qubra-api`
);

// Add working_dir to qubra-web
compose = compose.replace(
  `    container_name: qubra-web-dev\n    restart: unless-stopped`,
  `    container_name: qubra-web-dev\n    restart: unless-stopped\n    working_dir: /app/apps/qubra-web`
);

fs.writeFileSync('docker-compose.dev.yml', compose);
console.log('Fixed docker-compose.dev.yml');
