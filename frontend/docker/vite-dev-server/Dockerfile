FROM node:22

WORKDIR /app

# Install dependencies
COPY package*.json .
RUN npm ci

# This command is ran when the container is started, starting the vite dev server
ENTRYPOINT ["npm", "run", "dev"]

