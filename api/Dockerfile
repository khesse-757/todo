# Use Node.js 18 on Alpine Linux (lightweight)
FROM node:18-alpine

# Install build dependencies for bcrypt
RUN apk add --no-cache python3 make g++

# Set working directory inside container
WORKDIR /app

# Copy package files first (for Docker layer caching)
COPY package*.json ./

# Install dependencies fresh (ignore host node_modules)
RUN npm ci

# Copy the rest of the application (excluding node_modules via .dockerignore)
COPY . .

# Expose port 4000
EXPOSE 4000

# Start the API server
CMD ["npm", "start"]