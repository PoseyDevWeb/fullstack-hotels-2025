# Dockerfile minimal Next.js
FROM node:20-alpine

WORKDIR /app

# Installer les dépendances
COPY package*.json ./
RUN npm ci --only=production

# Copier le code source
COPY . .

# Build Next.js
RUN npm run build

# Port exposé
EXPOSE 3000

# Démarrage
CMD ["npm", "start"]
