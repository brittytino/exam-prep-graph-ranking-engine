import client from 'prom-client';

const collectDefaultMetrics = client.collectDefaultMetrics;
const Registry = client.Registry;
const register = new Registry();

collectDefaultMetrics({ register });

export const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in microseconds',
  labelNames: ['method', 'route', 'code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

export const activeUsersGauge = new client.Gauge({
  name: 'active_users',
  help: 'Number of active users at this moment'
});

export const dbQueryDurationMicroseconds = new client.Histogram({
  name: 'db_query_duration_seconds',
  help: 'Duration of database queries in microseconds',
  labelNames: ['model', 'action'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5]
});

register.registerMetric(httpRequestDurationMicroseconds);
register.registerMetric(activeUsersGauge);
register.registerMetric(dbQueryDurationMicroseconds);

export { register };
