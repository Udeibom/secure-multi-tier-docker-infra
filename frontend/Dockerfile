# STAGE 1: Build Environment
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci # 'npm ci' is faster and stricter than 'npm install' for automated builds

COPY . .
RUN npm run build

# STAGE 2: Production Environment
FROM nginx:alpine

# Copy the compiled static assets from the builder stage into Nginx's default public directory
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose standard HTTP port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]