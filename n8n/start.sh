#!/bin/sh
# Render's free disk is wiped on every restart, so set everything up again on each boot.
set -e
export N8N_PORT="${PORT:-5678}"
# No runner process is started (the workflow has no Code nodes), but n8n still wants a token.
export N8N_RUNNERS_AUTH_TOKEN="${N8N_RUNNERS_AUTH_TOKEN:-$(node -p "require('crypto').randomBytes(24).toString('hex')")}"

if [ -z "$N8N_OWNER_PASSWORD" ] || [ -z "$N8N_INSTANCE_OWNER_EMAIL" ]; then
  echo "Set N8N_OWNER_PASSWORD and N8N_INSTANCE_OWNER_EMAIL, or a stranger could claim this n8n." >&2
  exit 1
fi

# n8n takes the owner password as a bcrypt hash.
N8N_INSTANCE_OWNER_PASSWORD_HASH="$(node -e '
  const path = require("path");
  const { execSync } = require("child_process");
  const root = process.env.N8N_MODULES || path.join(execSync("npm root -g").toString().trim(), "n8n");
  const bcrypt = require(require.resolve("bcryptjs", { paths: [root] }));
  process.stdout.write(bcrypt.hashSync(process.env.N8N_OWNER_PASSWORD, 10));
')"
export N8N_INSTANCE_OWNER_PASSWORD_HASH
export N8N_INSTANCE_OWNER_MANAGED_BY_ENV=true

n8n import:workflow --input="${WORKFLOW_FILE:-/opt/medibridge/medibridge-workflow.json}"
n8n publish:workflow --id=medibridgeWeb001
exec n8n start
