# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Vite inlines VITE_* vars at build time. Provide them as build args so the
# same image definition can target any environment.
ARG VITE_AUTH_API_URL
ARG VITE_INVENTORY_API_URL
ARG VITE_WAITINGROOM_API_URL
ARG VITE_BOOKING_API_URL
ARG VITE_PAYMENT_API_URL
ENV VITE_AUTH_API_URL=$VITE_AUTH_API_URL \
    VITE_INVENTORY_API_URL=$VITE_INVENTORY_API_URL \
    VITE_WAITINGROOM_API_URL=$VITE_WAITINGROOM_API_URL \
    VITE_BOOKING_API_URL=$VITE_BOOKING_API_URL \
    VITE_PAYMENT_API_URL=$VITE_PAYMENT_API_URL

RUN npm run build

# ---- Runtime stage ----
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=5 \
  CMD wget -qO- http://localhost/ >/dev/null 2>&1 || exit 1
