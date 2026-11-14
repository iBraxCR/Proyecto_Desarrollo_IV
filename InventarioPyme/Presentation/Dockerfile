# Etapa 1: compilar Angular
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production

# Etapa 2: servir estáticos con nginx (y redirigir /api al contenedor de la API)
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/inventario-web/browser /usr/share/nginx/html
EXPOSE 80
