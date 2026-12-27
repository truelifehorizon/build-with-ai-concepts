# Environment settings example — placeholders only

Never put a real secret in this file, in git, or in Angular config
(everything shipped to the browser is public and readable in DevTools).

| Value | Lives in | Example name |
|---|---|---|
| API URL per environment | repository / environment variable | vars.API_URL |
| App name, resource group | variable | vars.APP_NAME, vars.RESOURCE_GROUP |
| Azure client ID (OIDC identity) | variable | vars.AZURE_CLIENT_ID |
| Database connection string | environment secret, then app setting | secrets.DB_CONNECTION_STRING, ConnectionStrings__Books |
| Third-party API key (server only) | environment secret / app setting | secrets.BOOKS_API_KEY |
| CORS allowed origin | app setting per environment | Cors__AllowedOrigin |
| Feature flag | app setting per environment | Features__NewSearch |
| Anything in Angular config | public by definition | API URL only, never a secret |

Staging and production have separate GitHub environments, each with its
own secrets and variables. Production requires a named reviewer and
deploys only from the main branch (configured on the environment).
Slot settings marked sticky stay with their slot during a swap.
