---
description: Install OpenAPI client code generation and generate a typed API client
disable-model-invocation: false
---

Install OpenAPI client generation and produce a typed API client. Follow these steps exactly:

1. **Check prerequisites** — verify that `VITE_API_SPEC_URL` is set in `.env`.
   - Read the `.env` file (if it exists) and check for that variable.
   - If it's missing, stop and tell the user to add it before continuing:
     ```env
     VITE_API_SPEC_URL=https://your-api.example.com/openapi.json
     ```

2. **Install package**
   ```bash
   npm install --save-dev @openapitools/openapi-generator-cli
   ```

3. **Add `generate-api` script to `package.json`** — in the `"scripts"` section, add:
   ```json
   "generate-api": "openapi-generator-cli generate -g typescript-axios -i $VITE_API_SPEC_URL -o ./src/generated/api --skip-validate-spec --additional-properties=withInterfaces=true,npmName=@app/api,supportsES6=true,typescriptThreePlus=true"
   ```

4. **Run the generator**
   ```bash
   npm run generate-api
   ```
   If this fails, report the error to the user and stop.

5. **Run typecheck** to verify:
   ```bash
   npm run typecheck
   ```

6. **Show the user** the contents of `_addons/openapi-gen/apiClientFactory.example.ts`
   as a reference for how to register their generated API classes in
   `src/services/api/apiClientFactory.ts`.

7. **Delete the addon source**:
   Delete the `_addons/openapi-gen/` directory.

8. **Tell the user** what was installed and next steps:
   - Generated client lives in `src/generated/api/`
   - Register API clients in `src/services/api/apiClientFactory.ts`
   - Re-run `npm run generate-api` whenever the API spec changes
