# Stage 1: Build the Angular application
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies; mounting is useful for local development only
RUN --mount=type=cache,target=/root/.npm \
    npm install

# Copy source code
COPY . .

# Build the app for production
RUN npm run build -- --configuration production --source-map=true

# STAGE 2: Serve the app with NGINX
FROM nginx:alpine

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy the built Angular app from the 'build' stage to the nginx web root
COPY --from=build /app/dist/e-assessment-fe/browser /usr/share/nginx/html

# Copy our custom nginx config (created in step 2)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
