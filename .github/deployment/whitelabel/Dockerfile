# syntax=docker/dockerfile:1.7

# Our server, web app and admin panel on top of the official image of the same
# version. The native module and node_modules come from the official image.
ARG AFFINE_VERSION
FROM ghcr.io/toeverything/affine:${AFFINE_VERSION}

RUN find /app/static -mindepth 1 -maxdepth 1 ! -name mobile -exec rm -rf {} +

COPY ./packages/backend/server/dist/main.js ./packages/backend/server/dist/main.js.map /app/dist/
COPY ./packages/frontend/apps/web/dist /app/static
COPY ./packages/frontend/admin/dist /app/static/admin
