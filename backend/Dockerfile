FROM node:22-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
RUN npm ci --workspace backend --include-workspace-root=false --ignore-scripts
COPY backend/ backend/
COPY shared/ shared/
RUN npm run build --workspace backend

FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/* \
    && install -d -o node -g node /var/lib/parkick/reports
WORKDIR /app/backend
COPY --from=build --chown=node:node /app/node_modules /app/node_modules
COPY --from=build --chown=node:node /app/backend/package.json ./
COPY --from=build --chown=node:node /app/backend/dist dist/
COPY --from=build --chown=node:node /app/backend/prisma prisma/
COPY --from=build --chown=node:node /app/backend/scripts/local-database.ts /app/backend/scripts/seed-docker.ts scripts/
COPY --from=build --chown=node:node /app/backend/src/generated/prisma src/generated/prisma/
COPY --from=build --chown=node:node /app/shared /app/shared
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]
