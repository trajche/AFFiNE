# syntax=docker/dockerfile:1.7

# Our server, web app and admin panel on top of the official image of the same
# version. The native module and node_modules come from the official image.
ARG AFFINE_VERSION
FROM ghcr.io/toeverything/affine:${AFFINE_VERSION}

# Nothing of the official web files may stay. The server looks in static/mobile
# first, so its worker would replace ours and send usage data. The mobile app
# itself is only served on canary.
RUN rm -rf /app/static

COPY ./packages/backend/server/dist/main.js ./packages/backend/server/dist/main.js.map /app/dist/
COPY ./packages/frontend/apps/web/dist /app/static
COPY ./packages/frontend/admin/dist /app/static/admin
# The server reads this file on start, even though the mobile app is not used.
COPY ./packages/frontend/apps/web/dist/assets-manifest.json /app/static/mobile/

# Stop the build if code that sends usage data gets back in.
RUN ! grep -rlE --include='*.js' 'api/telemetry/collect|ingest[.a-z]*[.]sentry[.]io|affine[.]run/static' /app/static
