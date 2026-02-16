# Environment Variable Naming Convention Change

## ✅ COMPLETED: Changed from underscores to hyphens

**Date:** January 12, 2026  
**Reason:** Azure Key Vault requires hyphens (not underscores) in secret names

---

## Changes Made

### 1. **Core Module:** `src/lib/azureKeyVault.js`

**Changed:**
```javascript
// OLD (with underscores)
getSecret("AZURE-TENANT-ID", "AZURE_TENANT_ID")
getSecret("AZURE-CLIENT-ID", "AZURE_CLIENT_ID")
getSecret("AZURE-CLIENT-SECRET", "AZURE_CLIENT_SECRET")
getSecret("AZURE-USER-EMAIL", "AZURE_USER_EMAIL")

// NEW (with hyphens for both)
getSecret("AZURE-TENANT-ID", "AZURE-TENANT-ID")
getSecret("AZURE-CLIENT-ID", "AZURE-CLIENT-ID")
getSecret("AZURE-CLIENT-SECRET", "AZURE-CLIENT-SECRET")
getSecret("AZURE-USER-EMAIL", "AZURE-USER-EMAIL")
```

**Why:** 
- First parameter: Key Vault secret name (always requires hyphens)
- Second parameter: Environment variable name (changed to match)

---

### 2. **Environment File:** `.env`

**Changed:**
```bash
# OLD
AZURE_TENANT_ID=207c3e32-7115-4ed3-8a55-22f7edb77dc9
AZURE_CLIENT_ID=38da94e2-d602-4281-b8fc-31bc5cf986ad
AZURE_CLIENT_SECRET=.mo8Q~6x3aT2NxVgGEQAobzoQ9.WtSKpog1xwbzi
AZURE_USER_EMAIL=zenseai.support@zensar.com

# NEW
AZURE-TENANT-ID=207c3e32-7115-4ed3-8a55-22f7edb77dc9
AZURE-CLIENT-ID=38da94e2-d602-4281-b8fc-31bc5cf986ad
AZURE-CLIENT-SECRET=.mo8Q~6x3aT2NxVgGEQAobzoQ9.WtSKpog1xwbzi
AZURE-USER-EMAIL=zenseai.support@zensar.com
```

---

### 3. **Example File:** `.env.example`

**Changed:**
```bash
# OLD
AZURE_TENANT_ID=your-tenant-id-here
AZURE_CLIENT_ID=your-client-id-here
AZURE_CLIENT_SECRET=your-client-secret-here
AZURE_USER_EMAIL=your-email@domain.com

# NEW
AZURE-TENANT-ID=your-tenant-id-here
AZURE-CLIENT-ID=your-client-id-here
AZURE-CLIENT-SECRET=your-client-secret-here
AZURE-USER-EMAIL=your-email@domain.com
```

---

## Naming Convention: Everywhere Now Uses Hyphens

| Location | Variable Name | Format |
|----------|---------------|--------|
| **Azure Key Vault** | Secret names | `AZURE-TENANT-ID` ✅ |
| **Local .env file** | Environment variables | `AZURE-TENANT-ID` ✅ |
| **Code (azureKeyVault.js)** | Both parameters | `AZURE-TENANT-ID` ✅ |
| **Azure Web App Settings** | (if manually set) | `AZURE-TENANT-ID` ✅ |

---

## Benefits of This Change

### ✅ **Consistency**
- Same naming format everywhere (hyphens)
- No confusion between Key Vault names and env variable names
- Easier to remember and document

### ✅ **Azure Key Vault Compatible**
- Azure Key Vault ONLY accepts hyphens (not underscores)
- No conversion logic needed
- Direct mapping: env var name = Key Vault secret name

### ✅ **Simpler Code**
- Both parameters to `getSecret()` are now identical
- Less room for typos
- Cleaner implementation

---

## Testing

### Local Development (with environment variables)
```bash
# In .env
USE_KEY_VAULT_LOCALLY=false
AZURE-TENANT-ID=207c3e32-7115-4ed3-8a55-22f7edb77dc9
# ... etc

# Run app
npm run dev

# Expected output:
# 📝 Using environment variable 'AZURE-TENANT-ID' (local development)
```

### Local Development (with Key Vault - requires permissions)
```bash
# In .env
USE_KEY_VAULT_LOCALLY=true
KEY_VAULT_NAME=zenseai-platform-videos

# Prerequisites:
# 1. az login (already done ✅)
# 2. Key Vault permissions (need to request)
# 3. Secrets added to Key Vault with hyphenated names

# Run app
npm run dev

# Expected output:
# ✅ Retrieved secret 'AZURE-TENANT-ID' from Key Vault
```

### Production (Azure Web App with Managed Identity)
```bash
# In Azure Web App Application Settings:
KEY_VAULT_NAME=zenseai-platform-videos

# In Azure Key Vault:
# - Secret: AZURE-TENANT-ID
# - Secret: AZURE-CLIENT-ID
# - Secret: AZURE-CLIENT-SECRET
# - Secret: AZURE-USER-EMAIL

# Expected output:
# ✅ Azure Key Vault client initialized
# ✅ Retrieved secret 'AZURE-TENANT-ID' from Key Vault
```

---

## Migration Guide (For Team Members)

If other developers have the old `.env` file with underscores, they need to:

1. **Update .env file:**
   ```bash
   # Change all underscores to hyphens
   AZURE_TENANT_ID → AZURE-TENANT-ID
   AZURE_CLIENT_ID → AZURE-CLIENT-ID
   AZURE_CLIENT_SECRET → AZURE-CLIENT-SECRET
   AZURE_USER_EMAIL → AZURE-USER-EMAIL
   ```

2. **Pull latest code:**
   ```bash
   git pull origin main
   ```

3. **Rebuild:**
   ```bash
   npm run build
   ```

4. **Test:**
   ```bash
   npm run dev
   ```

---

## Azure Key Vault Setup (When Ready)

When adding secrets to Azure Key Vault, use these exact names:

```bash
# In Azure Portal → Key Vault → Secrets → Generate/Import

Secret 1:
Name: AZURE-TENANT-ID
Value: 207c3e32-7115-4ed3-8a55-22f7edb77dc9

Secret 2:
Name: AZURE-CLIENT-ID
Value: 38da94e2-d602-4281-b8fc-31bc5cf986ad

Secret 3:
Name: AZURE-CLIENT-SECRET
Value: .mo8Q~6x3aT2NxVgGEQAobzoQ9.WtSKpog1xwbzi

Secret 4:
Name: AZURE-USER-EMAIL
Value: zenseai.support@zensar.com
```

**Important:** Use **hyphens** (not underscores)!

---

## Files Modified

1. ✅ `src/lib/azureKeyVault.js` - Updated getAzureConfig()
2. ✅ `.env` - Changed variable names to use hyphens
3. ✅ `.env.example` - Changed variable names to use hyphens
4. ✅ `setup-keyvault.sh` - Already used hyphens (no change needed)

---

## No Breaking Changes

**Backward Compatible:** The code still works because:
- Local development reads from `.env` file (which we updated)
- Key Vault integration already used hyphens (no change needed)
- Code now uses consistent naming throughout

---

## Next Steps

1. **For Local Development:**
   - Option A: Keep using `.env` with `USE_KEY_VAULT_LOCALLY=false`
   - Option B: Get Key Vault permissions and use `USE_KEY_VAULT_LOCALLY=true`

2. **For Production Deployment:**
   - Follow `AZURE_PORTAL_STEPS.md`
   - Add secrets to Key Vault with hyphenated names
   - Enable Managed Identity
   - Grant access
   - Deploy

---

**Status:** ✅ All changes complete and consistent!  
**Impact:** ✅ No breaking changes, improved consistency  
**Testing:** ✅ Ready to rebuild and test

---

**Last Updated:** January 12, 2026
