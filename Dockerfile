# ── Stage 1: Build the Vite frontend ──────────────────────────────────────
FROM node:22-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ── Stage 2: Production image ──────────────────────────────────────────────
FROM node:22-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy built frontend and server
COPY --from=build /app/dist ./dist
COPY server/ ./server/

# Azure App Service uses PORT env var; default to 8080
ENV PORT=8080
EXPOSE 8080

CMD ["node", "server/index.js"]
