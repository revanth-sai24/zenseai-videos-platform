# Azure Key Vault Integration Guide

This guide explains how to deploy your Next.js application to Azure Web App with Azure Key Vault for secure secret management.

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Azure Setup Steps](#azure-setup-steps)
3. [Code Changes](#code-changes)
4. [Deployment Steps](#deployment-steps)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- Azure subscription
- Azure CLI installed (optional but recommended)
- Node.js 18+ installed locally
- Git repository for deployment

---

## Azure Setup Steps

### Step 1: Create Azure Key Vault

1. **Via Azure Portal:**
   - Navigate to: [Azure Portal](https://portal.azure.com)
   - Click **Create a resource** → Search for **Key Vault**
   - Click **Create**

2. **Configuration:**
   ```
   Subscription: [Your subscription]
   Resource Group: [Create new or use existing]
   Key Vault Name: zense-ai-keyvault (must be globally unique)
   Region: [Same as your Web App]
   Pricing Tier: Standard
   ```

3. **Click "Review + Create"** → **Create**

### Step 2: Add Secrets to Key Vault

1. Go to your Key Vault → **Secrets** → **Generate/Import**

2. Add each secret (use **hyphens** in secret names for Azure Key Vault):

   | Secret Name | Value |
   |------------|-------|
   | `AZURE-TENANT-ID` | `207c3e32-7115-4ed3-8a55-22f7edb77dc9` |
   | `AZURE-CLIENT-ID` | `38da94e2-d602-4281-b8fc-31bc5cf986ad` |
   | `AZURE-CLIENT-SECRET` | `.mo8Q~6x3aT2NxVgGEQAobzoQ9.WtSKpog1xwbzi` |
   | `AZURE-USER-EMAIL` | `zenseai.support@zensar.com` |

   **Important:** Azure Key Vault secret names cannot contain underscores, so we use hyphens instead.

### Step 3: Create/Configure Azure Web App

1. **Create Web App:**
   - Navigate to: **Create a resource** → **Web App**
   - Configuration:
     ```
     Name: zense-ai-platform
     Runtime stack: Node 18 LTS
     Region: [Same as Key Vault]
     Pricing Plan: [Choose based on needs]
     ```

2. **Enable Managed Identity:**
   - Go to your Web App → **Identity**
   - Under **System assigned** tab:
     - Toggle **Status** to **On**
     - Click **Save**
   - **Copy the Object (principal) ID** - you'll need this next

### Step 4: Grant Key Vault Access to Web App

1. **Return to Key Vault** → **Access policies** → **Create**

2. **Configure Access Policy:**
   - **Secret permissions:** Select **Get** and **List**
   - **Select principal:** Paste the **Object ID** from Step 3
   - Click **Next** → **Next** → **Create**

3. **Verify:** You should see your Web App's managed identity listed in Access policies

### Step 5: Configure Web App Settings

1. Go to your Web App → **Configuration** → **Application settings**

2. Add the following setting:
   ```
   Name: KEY_VAULT_NAME
   Value: zense-ai-keyvault
   ```

3. Click **Save** (at the top) → **Continue**

---

## Code Changes

### Changes Already Implemented

✅ **New file:** `src/lib/azureKeyVault.js`
   - Handles Key Vault secret retrieval
   - Automatic fallback to environment variables for local development
   - Secret caching for performance

✅ **Updated:** `src/app/api/send-password/route.js`
   - Now uses `getAzureConfig()` to load secrets
   - Works with both Key Vault (production) and `.env` (local)

✅ **Updated:** `.env` file
   - Added `KEY_VAULT_NAME` variable

### Package Dependencies

Already installed:
- `@azure/keyvault-secrets` - For Key Vault access
- `@azure/identity` - For Managed Identity authentication

---

## Deployment Steps

### Option 1: Deploy via Azure Portal (Git Deploy)

1. **Connect Git Repository:**
   - Web App → **Deployment Center**
   - Source: **GitHub** (or other Git provider)
   - Authorize and select your repository
   - Branch: `main` (or your default branch)
   - Click **Save**

2. **Build Configuration:**
   - Build Provider: **App Service build service**
   - Click **Save**

3. **Monitor Deployment:**
   - Go to **Deployment Center** → **Logs** to see deployment progress

### Option 2: Deploy via VS Code

1. **Install Azure Extension:**
   - Install "Azure App Service" extension in VS Code

2. **Deploy:**
   - Right-click on your `frontend` folder
   - Select **Deploy to Web App**
   - Select your subscription and Web App
   - Confirm deployment

### Option 3: Deploy via Azure CLI

```bash
# Login to Azure
az login

# Navigate to your frontend folder
cd "/home/abhi/databuddy azure devops repos/zense-ai-platform-videos/frontend"

# Create deployment package
npm run build

# Deploy to Azure Web App
az webapp up --name zense-ai-platform --resource-group [your-resource-group]
```

---

## Testing

### 1. Test Locally (Before Deployment)

```bash
# Make sure .env file has all values
cd frontend
npm run dev
```

- Should use environment variables (not Key Vault)
- Check console for: `📝 Using environment variable 'AZURE_TENANT_ID' (local development)`

### 2. Test on Azure (After Deployment)

1. **Check Application Logs:**
   ```
   Web App → Monitoring → Log stream
   ```

2. **Look for these messages:**
   - ✅ `Azure Key Vault client initialized`
   - ✅ `Retrieved secret 'AZURE-TENANT-ID' from Key Vault`
   - ✅ `Azure configuration loaded successfully`

3. **Test the API:**
   - Visit: `https://your-app-name.azurewebsites.net`
   - Try the password send functionality
   - Check if emails are sent successfully

### 3. Verify Key Vault Access

**Azure Portal:**
- Key Vault → **Monitoring** → **Metrics**
- Select metric: **Total Service Api Hits**
- Should see API calls when your app runs

---

## Troubleshooting

### Issue: "Failed to retrieve secret from Key Vault"

**Solutions:**
1. Verify Managed Identity is enabled (Web App → Identity)
2. Check Access Policy exists (Key Vault → Access policies)
3. Ensure Object ID in Access Policy matches Web App's identity
4. Verify secret names use **hyphens** not underscores

### Issue: "DefaultAzureCredential failed"

**Solutions:**
1. Restart Web App after enabling Managed Identity
2. Check if `KEY_VAULT_NAME` is set in Application Settings
3. Verify Key Vault name is correct (no typos)

### Issue: "Application still works but uses .env"

**Check:**
- Look at logs for: `Using environment variable` (means Key Vault not working)
- Should see: `Retrieved secret from Key Vault` (means it's working)
- Remove `.env` secrets from **Application Settings** if they exist

### Issue: "Secret not found"

**Solutions:**
1. Verify secret name in Key Vault uses **hyphens** (e.g., `AZURE-TENANT-ID`)
2. Check if secret is enabled (not disabled or expired)
3. Verify Access Policy has **Get** permission

---

## Architecture Diagram

```
┌─────────────────────┐
│   Azure Web App     │
│  (Node.js Runtime)  │
│                     │
│  ┌───────────────┐  │
│  │  Next.js App  │  │
│  │               │  │
│  │  uses         │  │
│  │  Managed      │  │
│  │  Identity     │  │
│  └───────┬───────┘  │
└──────────┼──────────┘
           │
           │ Authenticates via
           │ Managed Identity
           ▼
┌─────────────────────┐
│  Azure Key Vault    │
│                     │
│  Secrets:           │
│  • AZURE-TENANT-ID  │
│  • AZURE-CLIENT-ID  │
│  • AZURE-CLIENT-... │
│  • AZURE-USER-EMAIL │
└─────────────────────┘
```

---

## Security Best Practices

✅ **Implemented:**
- Secrets stored in Azure Key Vault (not in code)
- Managed Identity (no credentials in app config)
- Secret caching (reduces Key Vault API calls)
- Automatic fallback for local development

✅ **Additional Recommendations:**
1. **Never commit `.env` to Git** (already in `.gitignore`)
2. **Rotate secrets regularly** (every 90 days)
3. **Monitor Key Vault access logs**
4. **Use Premium tier for production** (HSM-backed keys)
5. **Set up alerts** for unusual Key Vault access patterns

---

## Cost Estimation

Based on typical usage:

```
• Key Vault Standard: FREE (no charge for vault)
• Secret operations: ~$0.15-0.30/month
  - 50,000 operations/month @ $0.03 per 10,000

Total: ~$0.15-0.30/month
```

**Note:** Extremely low cost for significant security improvement!

---

## Next Steps

1. ✅ Deploy code changes to Git repository
2. ✅ Create Azure Key Vault and add secrets
3. ✅ Enable Managed Identity on Web App
4. ✅ Grant Key Vault access to Web App
5. ✅ Deploy application to Azure Web App
6. ✅ Test and verify Key Vault integration
7. ✅ Remove secrets from Application Settings (if any exist)
8. ✅ Set up monitoring and alerts

---

## Support

If you encounter issues:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review Azure Web App logs
3. Check Key Vault access logs
4. Contact Azure support if needed

---

**Last Updated:** January 2026
**Maintained by:** ZenseAI Team
