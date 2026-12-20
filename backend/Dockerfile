FROM node:26-trixie-slim
ENV NODE_ENV=production
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY docs/api /app/docs/api
COPY backend/src ./src
RUN mkdir /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["node", "src/main/server.ts"]
