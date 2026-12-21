#!/bin/sh
# Generates the API types from the running API, or from the document given as an argument.
set -e
source="${1:-${NEXT_PUBLIC_API_URL:-http://localhost:3001}/docs-json}"
pnpm exec openapi-typescript "$source" -o src/lib/api/schema.d.ts
pnpm exec prettier --write src/lib/api/schema.d.ts
