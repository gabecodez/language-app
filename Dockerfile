FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=5173 DATA_DIR=/data
RUN mkdir /data && chown node:node /data
COPY --from=build /app/dist ./dist
COPY package.json server.js ./
COPY src/courses.js src/stories.js src/grammar.js src/progress-rules.js ./src/
USER node
EXPOSE 5173
CMD ["node", "server.js"]
