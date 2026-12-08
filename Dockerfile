# ---- build ----
# node:22 (não alpine) porque inclui git, necessário para instalar @mfe-store/contracts do GitHub
FROM node:22 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# URL pública (vista pelo navegador) usada como "base" dos assets do remote
ARG PUBLIC_URL=http://localhost:3001
ENV PUBLIC_URL=$PUBLIC_URL
RUN npm run build

# ---- serve ----
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
