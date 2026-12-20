#!/bin/bash

cd "$(dirname "$0")" || exit 1

build_api_docs() {
    rm -rf "$1"
    mkdir -p "$1"
    (cd ../mirror-server && npx swagger-jsdoc -d openapi.yaml 'src/**/*.ts' -o "../mirror-website/$1/openapi.json") || { echo "API docs generation failed"; exit 1; }

    local SWAGGER_UI=node_modules/swagger-ui-dist
    cp $SWAGGER_UI/index.html $SWAGGER_UI/index.css $SWAGGER_UI/swagger-ui.css "$1/"
    cp $SWAGGER_UI/swagger-ui-bundle.js $SWAGGER_UI/swagger-ui-standalone-preset.js "$1/"
    cp $SWAGGER_UI/favicon-16x16.png $SWAGGER_UI/favicon-32x32.png "$1/"
    cp api-docs/swagger-initializer.js "$1/"
}

if [ "$1" = "dev" ]; then
    build_api_docs public/docs
    exit 0
fi

if [ "$EUID" -ne 0 ]; then
    echo "Run as root: sudo ./deploy.sh prod"
    exit 1
fi

if [ "$1" = "prod" ]; then
    TARGET=/var/www/mirror.nekoha.moe/
else
    echo "Usage: ./deploy.sh prod|dev"
    exit 1
fi

# Run build
npm run build || { echo "Build failed"; exit 1; }

# Generate sitemap in dist/
node gen-sitemap.js || { echo "Sitemap generation failed"; exit 1; }

build_api_docs dist/docs

sudo mkdir -p $TARGET

# Copy files to target directory
sudo cp -r dist/* $TARGET || { echo "Failed to copy files"; exit 1; }

# Change ownership
sudo chown -R www-data:www-data $TARGET || { echo "Failed to change ownership"; exit 1; }

# Set permissions
sudo chmod -R 755 $TARGET || { echo "Failed to set permissions"; exit 1; }

# .env
set -a
source .env
set +a

response=$(curl -s -X POST "https://api.cloudflare.com/client/v4/zones/$CF_ZONE_ID/purge_cache" \
  -H "Authorization: Bearer $CF_API_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{"purge_everything": true }')

if echo "$response" | grep -q '"success":true'; then
    echo "Cloudflare cache purged"
    echo "Done Deploying Page"
else
    echo "Failed to purge Cloudflare cache"
    echo "$response"
    exit 1
fi
