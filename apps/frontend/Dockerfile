FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY tsconfig.base.json ./
COPY apps/frontend/package.json ./apps/frontend/package.json
COPY packages/ui/package.json ./packages/ui/package.json
COPY packages/types/package.json ./packages/types/package.json

RUN npm install

COPY apps/frontend ./apps/frontend
COPY packages/ui ./packages/ui
COPY packages/types ./packages/types

RUN npm run build --workspace @bankstatus/types
RUN npm run build --workspace @bankstatus/ui
RUN npm run build --workspace @bankstatus/frontend

EXPOSE 3000

CMD ["sh", "-c", "npm run start --workspace @bankstatus/frontend"]
