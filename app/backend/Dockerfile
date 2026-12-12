# Use Node.js 22 Alpine base image
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy application source code
COPY src ./src

# Set production environment
ENV NODE_ENV=production

# Application port
EXPOSE 5000

# Run as non-root user
USER node

# Start application
CMD ["npm", "start"]
