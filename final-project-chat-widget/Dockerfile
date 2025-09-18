# Stage build
FROM public.ecr.aws/docker/library/node:lts-slim AS build

RUN apt-get update && apt-get install -y git gettext \
    && apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install
COPY . .

# Tạo .env.production trước build
RUN envsubst < ./.env.example > ./.env.production

# Build widget + app
RUN npm run build:widget:production


# Stage runtime
FROM public.ecr.aws/docker/library/node:lts-slim AS runtime

WORKDIR /usr/src/app

# Cài gettext để có envsubst
RUN apt-get update && apt-get install -y gettext \
    && apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Copy tất cả file build stage
COPY --from=build /usr/src/app ./

# Cài tất cả dependencies (dev + prod) vì bạn chạy build lại
RUN npm install

COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 3334
ENTRYPOINT ["/entrypoint.sh"]
CMD ["npm", "run", "dev:widget:production"]

