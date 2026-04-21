FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY tsconfig.base.json ./
COPY prisma ./prisma
COPY apps/worker/package.json ./apps/worker/package.json
COPY packages/config/package.json ./packages/config/package.json

RUN npm install

COPY apps/worker ./apps/worker
COPY packages/config ./packages/config

RUN npm run db:generate
RUN npm run build --workspace @bankstatus/config
RUN npm run build --workspace @bankstatus/worker

CMD ["sh", "-c", "npm run db:migrate && npm run start --workspace @bankstatus/worker"]
