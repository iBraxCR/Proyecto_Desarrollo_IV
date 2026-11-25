# Contenedor de la web: compila Angular y lo sirve con nginx.
# nginx tambien pasa /api, /docs y /phpmyadmin a sus contenedores, asi todo entra por el mismo puerto.

# 1) compilar Angular
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund
COPY . .
# en el servidor va bajo /desarrollo/: BASE_HREF=/desarrollo/ docker compose up -d --build web
ARG BASE_HREF=/
RUN npx ng build --configuration production --base-href "$BASE_HREF"

# 2) servir lo compilado
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/inventario-web/browser /usr/share/nginx/html
EXPOSE 80
