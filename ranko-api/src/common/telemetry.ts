import client from 'prom-client';

// Create a Registry
export const register = new client.Registry();

// Add default metrics (CPU, Memory, Event Loop Lag)
client.collectDefaultMetrics({ register, prefix: 'ranko_api_' });

// Define custom metrics
export const httpRequestsTotal = new client.Counter({
  name: 'ranko_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});
register.registerMetric(httpRequestsTotal);

export const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'ranko_http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [10, 50, 100, 200, 500, 1000, 2000, 5000],
});
register.registerMetric(httpRequestDurationMicroseconds);

export const activeSseConnections = new client.Gauge({
  name: 'ranko_active_sse_connections',
  help: 'Number of active Server-Sent Events connections',
});
register.registerMetric(activeSseConnections);
