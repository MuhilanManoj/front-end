# Add-on: OpenAPI Client Generation

Manual install steps (or run `/add-openapi` in Claude Code to do this automatically).

## 1. Prerequisites

Ensure `VITE_API_SPEC_URL` is set in your `.env` file:

```env
VITE_API_SPEC_URL=https://your-api.example.com/openapi.json
```

## 2. Install package

```bash
npm install --save-dev @openapitools/openapi-generator-cli
```

## 3. Add `generate-api` script to `package.json`

In the `"scripts"` section, add:

```json
"generate-api": "openapi-generator-cli generate -g typescript-axios -i $VITE_API_SPEC_URL -o ./src/generated/api --skip-validate-spec --additional-properties=withInterfaces=true,npmName=@app/api,supportsES6=true,typescriptThreePlus=true"
```

## 4. Generate the client

```bash
npm run generate-api
```

This creates `src/generated/api/` with typed API classes.

## 5. Register your API clients

Open `_addons/openapi-gen/apiClientFactory.example.ts` as a reference.
Copy its content into `src/services/api/apiClientFactory.ts`, then uncomment
the imports and client registrations for your generated API classes.

**Important:** Only do this AFTER step 4 succeeds — the imports reference
`src/generated/api/` which doesn't exist until the generator runs.

## 6. Verify

```bash
npm run typecheck
```
