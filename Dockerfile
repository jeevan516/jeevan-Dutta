# Portfolio: production image (built React site + Express server.ts in one Node process).
# Build:  docker build -t localhost:5000/portfolio:latest .
# Optional chatbot backend (baked into the client at build time):
#   docker build --build-arg VITE_CHAT_API_URL=https://<worker>/chat -t localhost:5000/portfolio:latest .

# ---- build: full install, vite build + dist/server.js ----
FROM node:22.21.1-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --legacy-peer-deps --no-audit --no-fund
COPY . .
ARG VITE_CHAT_API_URL=""
ENV VITE_CHAT_API_URL=${VITE_CHAT_API_URL}
# Build, then drop dev dependencies so the runtime stage copies production node_modules (no second download)
RUN npm run build && npm prune --omit=dev --legacy-peer-deps --no-audit --no-fund

# ---- runtime: production dependencies only ----
FROM node:22.21.1-alpine AS runtime
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    DEFAULT_APP_PORT=3000
WORKDIR /app
COPY package.json package-lock.json ./
COPY --from=build /src/node_modules ./node_modules
COPY --from=build /src/dist ./dist
# Visitor counter file (server.ts writes <root>/data/visitor-stats.json); a volume keeps it across rebuilds
COPY --chown=node:node data ./data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1
CMD ["node", "dist/server.js"]
