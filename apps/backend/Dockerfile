FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY tsconfig.base.json ./
COPY prisma ./prisma
COPY apps/backend/package.json ./apps/backend/package.json
COPY packages/config/package.json ./packages/config/package.json
COPY packages/types/package.json ./packages/types/package.json

RUN npm install

COPY apps/backend ./apps/backend
COPY packages/config ./packages/config
COPY packages/types ./packages/types

RUN npm run db:generate
RUN npm run build --workspace @bankstatus/types
RUN npm run build --workspace @bankstatus/config
RUN npm run build --workspace @bankstatus/backend

EXPOSE 3001

CMD ["sh", "-c", "npm run db:migrate && npm run seed:services --workspace @bankstatus/backend && npm run start --workspace @bankstatus/backend"]
