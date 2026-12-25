FROM mcr.microsoft.com/playwright/mcp:v0.0.88
USER root
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*
USER node
