# Use official Node.js LTS image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies - force clean install
RUN npm ci --only=production

# Copy application source
COPY . .

# Expose application port
EXPOSE 5000

# Set required environment variables (use --build-arg or runtime -e)
ENV MONGO_URI=mongodb://mongo:27017/attendance_portal
ENV JWT_SECRET=your_secure_secret
ENV PORT=5000

# Start the application
CMD ["npm", "start"]
