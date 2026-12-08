# syntax=docker/dockerfile:1
# Build the apiDoc documentation (needs dev dependencies)
FROM node:22-slim AS docs
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY apidoc.json ./
COPY src ./src
RUN npm run docs

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev
COPY src ./src
COPY --from=docs /app/docs ./docs
RUN mkdir -p uploads && chown node:node uploads
USER node
EXPOSE 3000
CMD ["node", "src/app.js"]
