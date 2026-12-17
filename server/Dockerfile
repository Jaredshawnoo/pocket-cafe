FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js board.js backup.js account.js names.js ./
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "server.js"]
