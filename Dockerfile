# Use the official Bun image
FROM node:22-slim AS build

# Set working directory
WORKDIR /app

# Copy everything
COPY package.json package-lock.json ./

# Install dependencies
RUN  npm ci
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm install tsx
COPY --from=build /app/dist ./dist
COPY src ./src
EXPOSE 3000
CMD ["npx", "tsx", "src/server.ts"]
