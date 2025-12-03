# Tahap 1: Build (Ganti ke Node 20)
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Tahap 2: Serve dengan Nginx
FROM nginx:alpine
# Copy hasil build dari tahap 1
COPY --from=build /app/dist /usr/share/nginx/html
# Config Nginx agar support Single Page Application (SPA) React
RUN echo 'server { listen 80; root /usr/share/nginx/html; index index.html; location / { try_files $uri $uri/ /index.html; } }' > /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]