FROM node:20-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY backend/src ./src

RUN mkdir -p /app/uploads

EXPOSE 4000

CMD ["node", "src/index.js"]
