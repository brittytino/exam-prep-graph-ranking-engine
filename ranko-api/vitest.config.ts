import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
    alias: {
      '@': path.resolve(__dirname, './'),
    },
    env: {
      DATABASE_URL: 'postgresql://dummy:dummy@localhost:5432/dummy',
      REDIS_URL: 'redis://localhost:6379',
      RABBITMQ_URL: 'amqp://localhost:5672',
      JWT_SECRET: 'dummy-secret-for-build-minimum-32-chars',
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD_HASH: 'dummy',
      ADMIN_MAIL: 'admin@example.com',
      APP_BASE_URL: 'http://localhost:3001',
      WEB_BASE_URL: 'http://localhost:3000',
    },
  },
});
