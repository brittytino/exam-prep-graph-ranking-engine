# ═══════════════════════════════════════════════════
#  ranko-app Dockerfile — Flutter Web + Nginx
# ═══════════════════════════════════════════════════

# Stage 1: Flutter web build (pinned Flutter 3.24.0)
FROM ghcr.io/cirruslabs/flutter:3.24.0 AS builder
WORKDIR /app
ARG API_BASE_URL=http://localhost:3001

# Copy pubspec files first for dependency caching
COPY pubspec.yaml pubspec.lock* ./
RUN flutter pub get

# Copy source and build
COPY . .
RUN flutter build web \
    --release \
    --dart-define=API_BASE_URL=$API_BASE_URL \
    --no-tree-shake-icons \
    --web-renderer canvaskit

# Stage 2: Nginx server
FROM nginx:1.25-alpine AS runner
COPY --from=builder /app/build/web /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Add health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:80/ || exit 1

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
