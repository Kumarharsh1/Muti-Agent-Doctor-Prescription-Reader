FROM n8nio/n8n:2.50.20
COPY n8n/medibridge-workflow.json n8n/start.sh /opt/medibridge/
ENV N8N_BLOCK_ENV_ACCESS_IN_NODE=false \
    N8N_DIAGNOSTICS_ENABLED=false \
    N8N_PERSONALIZATION_ENABLED=false \
    EXECUTIONS_DATA_SAVE_ON_SUCCESS=none \
    EXECUTIONS_DATA_SAVE_ON_ERROR=none \
    N8N_PROXY_HOPS=1 \
    N8N_LISTEN_ADDRESS=0.0.0.0 \
    N8N_RUNNERS_MODE=external \
    N8N_DISABLED_MODULES=policy-infrastructure,inbound-auth-core,insights,external-secrets,community-packages,data-table,oauth-server,mcp,mcp-discovery,provisioning,breaking-changes,source-control,dynamic-credentials,chat-hub,sso-oidc,sso-saml,log-streaming,ldap,quick-connect,workflow-builder,favorites,redaction,instance-registry,otel,token-exchange,instance-version-history,encryption-key-manager,oauth-jwe,n8n-packages,runtime-credentials,mcp-registry,workflow-reviews,inbox,promotions,skills,instance-ai,knowledge,agents,hardening-rules,agent-evals,scim,type-availability-policies \
    NODE_OPTIONS=--max-old-space-size=384
ENTRYPOINT ["tini", "--", "/bin/sh", "/opt/medibridge/start.sh"]
