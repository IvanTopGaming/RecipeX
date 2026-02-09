FROM node:24-alpine

WORKDIR /usr/src/app

RUN apk add --no-cache openssl

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . .

ENV DATABASE_URL="postgresql://dummy:5432/db"
RUN npx prisma generate

EXPOSE 3000

CMD ["npm", "run", "start:dev"]