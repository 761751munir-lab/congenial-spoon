FROM node:22-slim

RUN apt-get update && apt-get install -y python3 python3-pip ffmpeg curl unzip && rm -rf /var/lib/apt/lists/*
RUN pip3 install --break-system-packages "yt-dlp[default]"
RUN curl -fsSL https://deno.land/install.sh | DENO_INSTALL=/usr/local sh

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

ENV PORT=3000
EXPOSE 3000

CMD ["node", "server.js"]
