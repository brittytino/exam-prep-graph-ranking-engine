# ═══════════════════════════════════════════════════
#  ranko-app Dockerfile — Flutter Web Build + Nginx
# ═══════════════════════════════════════════════════

# Stage 1: Flutter web build
FROM ghcr.io/cirruslabs/flutter:stable AS builder
WORKDIR /app

ARG API_BASE_URL=http://localhost:3001
ENV API_BASE_URL=$API_BASE_URL

# Copy pubspec files first for dependency caching
COPY pubspec.yaml pubspec.lock* ./
RUN flutter pub get

# Copy source
COPY . .

# Build Flutter web
RUN flutter build web \
    --release \
    --dart-define=API_BASE_URL=$API_BASE_URL \
    --no-tree-shake-icons

# Stage 2: Nginx server
FROM nginx:alpine AS runner

# Copy built Flutter web
COPY --from=builder /app/build/web /usr/share/nginx/html

# Custom nginx config for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
