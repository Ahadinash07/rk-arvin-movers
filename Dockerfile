FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN npm run build

FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production DATA_DIR=/data/data UPLOAD_DIR=/data/uploads
COPY --from=build /app ./
RUN addgroup -S app && adduser -S app -G app && mkdir -p /data/data /data/uploads && chown -R app:app /data /app/.next
USER app
VOLUME ["/data"]
EXPOSE 3000
CMD ["npm", "start"]
