# Azure Key Vault Deployment Checklist

Use this quick checklist when deploying to Azure Web App with Key Vault.

## Pre-Deployment Checklist

### Azure Resources
- [ ] Create Azure Key Vault
- [ ] Add all secrets to Key Vault with correct names:
  - [ ] `AZURE-TENANT-ID`
  - [ ] `AZURE-CLIENT-ID`
  - [ ] `AZURE-CLIENT-SECRET`
  - [ ] `AZURE-USER-EMAIL`
- [ ] Create or identify Azure Web App
- [ ] Note the Web App's resource group and region

### Enable Managed Identity
- [ ] Go to Web App → Identity → System assigned
- [ ] Turn Status to **On**
- [ ] Save and copy the **Object (principal) ID**

### Grant Key Vault Access
- [ ] Go to Key Vault → Access policies → Create
- [ ] Select permissions: **Get** and **List** (under Secret permissions)
- [ ] Select principal: Paste the Object ID
- [ ] Create the access policy

### Configure Web App
- [ ] Go to Web App → Configuration → Application settings
- [ ] Add setting: `KEY_VAULT_NAME` = `zense-ai-keyvault` (or your vault name)
- [ ] Save

## Deployment Checklist

### Code Deployment
- [ ] Commit all code changes to Git
- [ ] Push to remote repository
- [ ] Deploy to Azure Web App (via Portal, VS Code, or CLI)
- [ ] Wait for deployment to complete

### Post-Deployment Verification
- [ ] Go to Web App → Log stream
- [ ] Look for success messages:
  - [ ] ✅ `Azure Key Vault client initialized`
  - [ ] ✅ `Retrieved secret 'AZURE-TENANT-ID' from Key Vault`
  - [ ] ✅ `Azure configuration loaded successfully`
- [ ] Test application functionality
- [ ] Verify emails are sent successfully

## Monitoring Setup (Optional but Recommended)
- [ ] Enable Application Insights for Web App
- [ ] Set up alerts for Key Vault access failures
- [ ] Configure diagnostic logging
- [ ] Review Key Vault metrics

## Security Cleanup
- [ ] Remove any secrets from Web App Application Settings (if they exist)
- [ ] Verify `.env` file is in `.gitignore`
- [ ] Confirm secrets are not in Git history
- [ ] Document who has Key Vault access

## Troubleshooting Checklist (If Issues Occur)

### Key Vault Not Working
- [ ] Check Managed Identity is enabled and saved
- [ ] Verify Access Policy exists with correct Object ID
- [ ] Confirm secret names use hyphens (not underscores)
- [ ] Verify `KEY_VAULT_NAME` is set correctly
- [ ] Restart Web App

### Application Errors
- [ ] Check Web App logs for error messages
- [ ] Verify all 4 secrets exist in Key Vault
- [ ] Test locally with `.env` file to isolate issue
- [ ] Check if NPM packages installed correctly

### Permission Errors
- [ ] Verify Access Policy has both Get and List permissions
- [ ] Check if secrets are enabled (not disabled/expired)
- [ ] Confirm Object ID matches Web App's identity
- [ ] Try recreating the Access Policy

---

## Quick Commands

### Test Locally
```bash
cd frontend
npm run dev
# Should use .env file
```

### Deploy via Azure CLI
```bash
az login
cd frontend
npm run build
az webapp up --name zense-ai-platform --resource-group [your-rg]
```

### View Logs
```bash
az webapp log tail --name zense-ai-platform --resource-group [your-rg]
```

### Restart Web App
```bash
az webapp restart --name zense-ai-platform --resource-group [your-rg]
```

---

## Expected Timeline

- Azure Key Vault setup: **5-10 minutes**
- Code deployment: **5-15 minutes**
- Testing and verification: **5-10 minutes**
- **Total: ~15-35 minutes**

---

**Status Indicators:**
- ✅ = Working correctly
- ⚠️ = Warning (may work but needs attention)
- ❌ = Error (requires fix)

Look for these in your logs!
