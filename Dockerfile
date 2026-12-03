FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY server.js ./
COPY controllers ./controllers
COPY models ./models
COPY routes ./routes
COPY middleware ./middleware
COPY services ./services

EXPOSE 5000

CMD ["node", "server.js"]