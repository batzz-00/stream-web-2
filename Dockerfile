FROM oven/bun:1 AS base
WORKDIR /usr/src/app

FROM base AS install
ENV NODE_ENV=production
COPY package.json bun.lock /usr/src/app/
RUN bun install --frozen-lockfile


FROM base AS build
ENV NODE_ENV=production
COPY --from=install /usr/src/app/node_modules /usr/src/app/node_modules
COPY . /usr/src/app
RUN ls /usr/src/app
RUN bun run build
RUN ls /usr/src/app

FROM base AS release
ENV NODE_ENV=production
COPY --from=build /usr/src/app/dist /usr/src/app/dist
COPY server.ts /usr/src/app/server.ts

# run the app
USER bun
EXPOSE 5002/tcp
ENTRYPOINT [ "bun", "run", "/usr/src/app/server.ts" ]