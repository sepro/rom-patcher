FROM mcr.microsoft.com/devcontainers/javascript-node:24-bookworm

# Pillow is only for scripts/make_cutouts.py, the website brings its own Python
RUN apt-get update \
    && apt-get install -y --no-install-recommends gh python3 python3-pil \
    && rm -rf /var/lib/apt/lists/*

# Must match the playwright version in package.json, each version only finds its own browser
ARG PLAYWRIGHT_VERSION=1.63.0
ENV PLAYWRIGHT_BROWSERS_PATH=/opt/playwright
RUN npx --yes playwright@${PLAYWRIGHT_VERSION} install --with-deps chromium \
    && chmod -R a+rX /opt/playwright \
    && rm -rf /var/lib/apt/lists/*
