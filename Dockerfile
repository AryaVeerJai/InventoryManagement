FROM node:22-alpine AS web
WORKDIR /web
COPY organization_inventory_dashboard/package.json ./
RUN npm install --legacy-peer-deps
COPY organization_inventory_dashboard .
RUN echo '{"API_URL":"/api/v1"}' > public/config.json \
 && VITE_API_BASE_URL=/api/v1 npx vite build --base=/ --outDir dist

FROM node:22-alpine
WORKDIR /app
COPY organization_Inventory_backend/package*.json ./
RUN npm ci --omit=dev
COPY organization_Inventory_backend .
COPY --from=web /web/dist ./public
RUN rm -rf admin && mkdir -p uploads/csv uploads/email uploads/logos uploads/organisation uploads/user-image \
 && chown -R node:node /app
ENV PORT=5000
LABEL tenant.data-dir=/app/uploads
USER node
EXPOSE 5000
CMD ["node", "server.js"]
