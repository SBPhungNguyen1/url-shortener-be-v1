NODE_ENV=development

HOST=localhost
PORT=3001
APP_LANGUAGE=vi
FALLBACK_LANGUAGE=vi
TZ=Asia/Ho_Chi_Minh
REQUEST_BODY_LIMIT=50mb

ENABLE_CRON=false
CRON_EXPRESSION=0 0 * * *

# Database
CONTAINER_NAME=url-shortener-v1
DB_HOST=localhost
DB_PORT=5434
DB_USERNAME=postgres
DB_PASSWORD=
DB_DATABASE=url-shortener-db-v1

# Supabase
DATABASE_URL=

#
BASE_URL=http://localhost:3001
EXPIRED_DAYS=60d