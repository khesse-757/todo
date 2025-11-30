# Use Node.js 18 on Alpine Linux (lightweight)
FROM node:18-alpine

# Set working directory inside container
WORKDIR /app

# Copy package files first (for Docker layer caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Expose port 3000 (React default)
EXPOSE 3000

# Start the React development server
CMD ["npm", "start"]