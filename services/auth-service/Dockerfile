FROM node:18-alpine
WORKDIR /app
COPY ../../shared /app/shared
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3001
CMD ["node", "index.js"]
