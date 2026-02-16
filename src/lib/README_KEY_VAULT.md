# Azure Key Vault Integration Module

This module provides seamless integration with Azure Key Vault for secure secret management in your Next.js application.

## Features

- 🔐 **Secure Secret Storage**: Retrieve secrets from Azure Key Vault using Managed Identity
- 🔄 **Automatic Fallback**: Falls back to environment variables for local development
- ⚡ **Performance Caching**: Caches secrets for 1 hour to minimize Key Vault API calls
- 🛡️ **Zero Credentials**: Uses Managed Identity (no credentials in code)
- 📊 **Detailed Logging**: Clear console messages for debugging

## How It Works

```javascript
// In production on Azure Web App
getSecret("AZURE-TENANT-ID", "AZURE_TENANT_ID")
// → Retrieves from Key Vault using Managed Identity
// → Console: ✅ Retrieved secret 'AZURE-TENANT-ID' from Key Vault

// In local development
getSecret("AZURE-TENANT-ID", "AZURE_TENANT_ID")
// → Falls back to process.env.AZURE_TENANT_ID
// → Console: 📝 Using environment variable 'AZURE_TENANT_ID' (local development)
```

## Usage

### Basic Usage

```javascript
import { getSecret } from '@/lib/azureKeyVault';

// Get a single secret
const tenantId = await getSecret("AZURE-TENANT-ID", "AZURE_TENANT_ID");
```

### Recommended Usage (Get All Config)

```javascript
import { getAzureConfig } from '@/lib/azureKeyVault';

// Get all Azure configuration secrets at once
const config = await getAzureConfig();
// Returns: { tenantId, clientId, clientSecret, userEmail }

console.log(config.tenantId);    // "207c3e32-7115-4ed3-8a55-22f7edb77dc9"
console.log(config.clientId);    // "38da94e2-d602-4281-b8fc-31bc5cf986ad"
console.log(config.userEmail);   // "zenseai.support@zensar.com"
```

### In API Routes

```javascript
// src/app/api/your-route/route.js
import { NextResponse } from "next/server";
import { getAzureConfig } from "@/lib/azureKeyVault";

export async function POST(request) {
  try {
    // Load configuration from Key Vault or .env
    const config = await getAzureConfig();
    
    // Use the config
    console.log("Using tenant:", config.tenantId);
    
    // Your API logic here...
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
```

## API Reference

### `getSecret(secretName, envVarName)`

Retrieves a secret from Key Vault or environment variable.

**Parameters:**
- `secretName` (string): Name of the secret in Key Vault (use hyphens: `AZURE-TENANT-ID`)
- `envVarName` (string): Name of the environment variable (use underscores: `AZURE_TENANT_ID`)

**Returns:** `Promise<string>` - The secret value

**Throws:** Error if secret not found in either location

**Example:**
```javascript
const secret = await getSecret("MY-API-KEY", "MY_API_KEY");
```

### `getAzureConfig()`

Retrieves all Azure configuration secrets.

**Returns:** `Promise<Object>` with properties:
- `tenantId` (string)
- `clientId` (string)
- `clientSecret` (string)
- `userEmail` (string)

**Throws:** Error if any required secret is missing

**Example:**
```javascript
const { tenantId, clientId, clientSecret, userEmail } = await getAzureConfig();
```

### `clearSecretCache()`

Clears the in-memory secret cache.

**Returns:** `void`

**Example:**
```javascript
import { clearSecretCache } from '@/lib/azureKeyVault';

clearSecretCache();
// Console: 🧹 Secret cache cleared
```

### `isUsingKeyVault()`

Check if the application is using Key Vault (running on Azure).

**Returns:** `boolean` - `true` if using Key Vault, `false` if using environment variables

**Example:**
```javascript
import { isUsingKeyVault } from '@/lib/azureKeyVault';

if (isUsingKeyVault()) {
  console.log("Running on Azure with Key Vault");
} else {
  console.log("Running locally with .env");
}
```

## Environment Variables

### Required for Local Development

```env
# .env
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
AZURE_USER_EMAIL=your-email@domain.com
```

### Required for Azure Web App

```env
# Azure Web App → Configuration → Application Settings
KEY_VAULT_NAME=zense-ai-keyvault
```

**Note:** When running on Azure Web App, the actual secrets are retrieved from Key Vault, not from Application Settings.

## Secret Naming Convention

Azure Key Vault has different naming rules than environment variables:

| Location | Format | Example |
|----------|--------|---------|
| Key Vault | Hyphens | `AZURE-TENANT-ID` |
| Environment Variable | Underscores | `AZURE_TENANT_ID` |

The module automatically handles this difference!

## Caching

Secrets are cached for **1 hour (3600 seconds)** to minimize API calls to Key Vault.

**Benefits:**
- Reduced latency
- Lower Key Vault costs
- Better performance

**Cache Behavior:**
```javascript
// First call - retrieves from Key Vault
await getSecret("AZURE-TENANT-ID", "AZURE_TENANT_ID");
// → Key Vault API call

// Second call (within 1 hour) - uses cache
await getSecret("AZURE-TENANT-ID", "AZURE_TENANT_ID");
// → Returns cached value (no API call)

// After 1 hour - refreshes from Key Vault
await getSecret("AZURE-TENANT-ID", "AZURE_TENANT_ID");
// → New Key Vault API call
```

## Error Handling

The module provides clear error messages:

```javascript
try {
  const config = await getAzureConfig();
} catch (error) {
  // Error messages:
  // ❌ "Failed to retrieve 'AZURE-TENANT-ID' from Key Vault: [reason]"
  // ❌ "Secret 'AZURE-TENANT-ID' not found in Key Vault and environment variable 'AZURE_TENANT_ID' is not set"
  // ❌ "Failed to load Azure configuration from Key Vault or environment variables"
}
```

## Console Output

The module provides clear logging for debugging:

### On Azure (using Key Vault)
```
✅ Azure Key Vault client initialized
✅ Retrieved secret 'AZURE-TENANT-ID' from Key Vault
✅ Retrieved secret 'AZURE-CLIENT-ID' from Key Vault
✅ Retrieved secret 'AZURE-CLIENT-SECRET' from Key Vault
✅ Retrieved secret 'AZURE-USER-EMAIL' from Key Vault
✅ Azure configuration loaded successfully
```

### Locally (using .env)
```
📝 Using environment variable 'AZURE_TENANT_ID' (local development)
📝 Using environment variable 'AZURE_CLIENT_ID' (local development)
📝 Using environment variable 'AZURE_CLIENT_SECRET' (local development)
📝 Using environment variable 'AZURE_USER_EMAIL' (local development)
✅ Azure configuration loaded successfully
```

### If Key Vault fails (automatic fallback)
```
⚠️  Failed to retrieve 'AZURE-TENANT-ID' from Key Vault: [error]
⚠️  Falling back to environment variable...
📝 Using environment variable 'AZURE_TENANT_ID' (local development)
```

## Security Best Practices

✅ **Implemented:**
- Secrets never logged to console
- Managed Identity (no credentials in code)
- Automatic cache expiration
- Graceful fallback for development

✅ **Recommendations:**
- Never commit `.env` file
- Rotate secrets every 90 days
- Use Premium Key Vault for production
- Monitor Key Vault access logs
- Set up alerts for unusual access

## Testing

### Test Locally
```bash
cd frontend
npm run dev
# Should see: 📝 Using environment variable...
```

### Test on Azure
```bash
# Deploy to Azure
# Check logs should show: ✅ Retrieved secret from Key Vault
```

## Troubleshooting

### "Failed to retrieve secret from Key Vault"
- Check Managed Identity is enabled
- Verify Access Policy exists
- Confirm secret names use hyphens

### "DefaultAzureCredential failed"
- Restart Web App
- Check `KEY_VAULT_NAME` setting
- Verify Key Vault name is correct

### "Secret not found"
- Verify secret exists in Key Vault
- Check secret is enabled
- Confirm Access Policy has Get permission

## Performance

### API Call Reduction
With caching enabled:
- **Without caching:** 4 secrets × 100 requests/hour = 400 API calls/hour = ~$0.01/hour
- **With caching:** 4 secrets × 1 request/hour = 4 API calls/hour = ~$0.0001/hour

**Savings: 99% reduction in API calls!**

## Migration Guide

### From Environment Variables

**Before:**
```javascript
const tenantId = process.env.AZURE_TENANT_ID;
const clientId = process.env.AZURE_CLIENT_ID;
```

**After:**
```javascript
import { getAzureConfig } from '@/lib/azureKeyVault';

const config = await getAzureConfig();
const tenantId = config.tenantId;
const clientId = config.clientId;
```

**Benefits:**
- ✅ Works with both Key Vault and .env
- ✅ Automatic caching
- ✅ Better error handling
- ✅ No code changes needed when switching environments

## Dependencies

Required packages (already installed):
- `@azure/keyvault-secrets` - Key Vault SDK
- `@azure/identity` - Managed Identity authentication

```json
{
  "dependencies": {
    "@azure/keyvault-secrets": "^4.x.x",
    "@azure/identity": "^4.x.x"
  }
}
```

## License

Part of the ZenseAI Data Platform project.

---

**Questions?** Check the [full setup guide](./AZURE_KEY_VAULT_SETUP.md) or [deployment checklist](./DEPLOYMENT_CHECKLIST.md).
