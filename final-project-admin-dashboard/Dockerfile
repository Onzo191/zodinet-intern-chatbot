FROM public.ecr.aws/docker/library/node:lts-slim as build
RUN apt-get update && apt-get install -y \
   git gettext \
   && apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

ENV PORT 4001

# Create app directory
RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app

# Installing dependencies
COPY package*.json /usr/src/app/
# COPY .npmrc /usr/src/app/
RUN npm install --legacy-peer-deps

ENV NODE_ENV production

# Copying source files
COPY . /usr/src/app

# Building app
# RUN envsubst < .env.example > .env
RUN npm run build

EXPOSE 4001

# Running the app
CMD ["/bin/sh",  "-c",  "envsubst < .env.example > .env && exec npm run start"]
# CMD ["/bin/sh",  "-c",  "npm run start"]
