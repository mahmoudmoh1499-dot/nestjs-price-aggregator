FROM node:18-bullseye-slim

RUN apt-get update && apt-get install -y openssl procps

WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install

# Copy application files
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build the NestJS application
RUN npm run build

EXPOSE 3000

# Run migrations, seed the database, and start the app
CMD ["sh", "-c", "npx prisma migrate deploy && npx ts-node prisma/seed.ts && npm run start:prod"]
