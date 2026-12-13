# syntax=docker/dockerfile:1
# The recettes-front image: built by CI (.github/workflows/ci.yml), run by recettes-infra.
# Why it is built this way: docs/deployment-images.md
# Base images are pinned by digest; Dependabot proposes the new ones.

# ---- Build: the static application ----
FROM node:26-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS build
WORKDIR /build

# The manifests first, so that the install stays cached while only the sources change.
# --ignore-scripts, as in CI: no install script of a dependency runs.
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

# ---- Run: Caddy serving the build, as an unprivileged user ----
FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0

RUN addgroup -S -g 10001 recettes \
 && adduser -S -D -H -u 10001 -G recettes -s /sbin/nologin recettes \
 && chown -R recettes:recettes /config /data

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /build/dist /srv

# /api goes to BACK_UPSTREAM, "back:8080" by default (the Caddyfile): the back-end service of recettes-infra's compose file.
USER recettes
EXPOSE 8080
