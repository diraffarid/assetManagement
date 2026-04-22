FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy application files
COPY dist ./dist
COPY uploads ./uploads

EXPOSE 3001

CMD ["node", "dist/main"]
