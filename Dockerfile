FROM node:20-alpine AS base
RUN apk add --no-cache openssl libc6-compat
RUN corepack enable && corepack prepare pnpm@10.20.0 --activate
WORKDIR /app

FROM base AS dependencies
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY libs/engine/package.json ./libs/engine/
COPY applications/web/package.json ./applications/web/
COPY applications/backend/package.json ./applications/backend/package.json
COPY applications/backend/prisma ./applications/backend/prisma
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/libs/engine/node_modules ./libs/engine/node_modules
COPY --from=dependencies /app/applications/web/node_modules ./applications/web/node_modules
COPY --from=dependencies /app/applications/backend/node_modules ./applications/backend/node_modules
COPY . .
RUN cd applications/backend && pnpm prisma:generate
RUN pnpm build

FROM base AS production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/applications/web/node_modules ./applications/web/node_modules
COPY --from=build /app/applications/backend/node_modules ./applications/backend/node_modules
COPY --from=build /app/libs/engine/node_modules ./libs/engine/node_modules
COPY --from=build /app/applications/web/build ./applications/web/build
COPY --from=build /app/applications/backend/dist ./applications/backend/dist

COPY libs/engine/src ./libs/engine/src
COPY applications/backend/src ./applications/backend/src
COPY applications/backend/prisma ./applications/backend/prisma
COPY applications/backend/package.json ./applications/backend/
COPY applications/web/package.json ./applications/web/
COPY libs/engine/package.json ./libs/engine/
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./

WORKDIR /app/applications/web
EXPOSE 3000
CMD ["pnpm", "start"]
