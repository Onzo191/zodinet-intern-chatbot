# ---- Base Node ----
# FROM public.ecr.aws/docker/library/node:20.10.0-slim AS base

# RUN apt-get update && apt-get install -y \
#     git gettext python3 \
#     && apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

FROM public.ecr.aws/docker/library/node:20.10.0-slim AS base

RUN apt-get update && apt-get install -y \
    git gettext python3 chromium\
    && apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*



WORKDIR /app
RUN mkdir src templates
RUN chown -R node:node /app
USER node

# ---- Dependencies ----
FROM base AS dependencies
WORKDIR /app
COPY --chown=node:node ./package*.json ./
RUN npm ci --legacy-peer-deps

# ---- Build ----
FROM dependencies AS build
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY ./src ./src
COPY ./ts*.json ./
COPY nest-cli.json ./
COPY ./data-source.ts ./data-source.ts
COPY ./pgvectorstore.config.ts ./
RUN npm run build

# --- Release ----
FROM base AS release

ENV NODE_ENV=production

ARG SWAGGER_VERSION
ENV SWAGGER_VERSION=$SWAGGER_VERSION

WORKDIR /app
RUN echo "SWAGGER_VERSION=$SWAGGER_VERSION" >> .buildenv
RUN mkdir -p dist templates node_modules
RUN chown -R node:node /app
RUN echo "Build with version:" ${SWAGGER_VERSION}

USER node
COPY --from=build /app/dist ./dist
COPY --from=build /app/templates ./templates

COPY --from=dependencies /app/node_modules ./node_modules

COPY ./docker/entrypoint.sh ./entrypoint.sh
COPY .env.sample ./.env.sample

CMD ["/bin/sh", "/app/entrypoint.sh"]

EXPOSE 3001
