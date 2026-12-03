FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY prisma/schema.prisma prisma/
RUN npm ci
COPY . .
RUN npm run build && mkdir /data
ENV DATABASE_URL=file:/data/taskflow.db
ENV HOSTNAME=0.0.0.0
EXPOSE 3000
CMD ["sh", "-c", "npm run db:push && exec npm start"]
