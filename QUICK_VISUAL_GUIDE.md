# Azure Portal Configuration - Quick Visual Flowchart

## Complete Implementation Flow

```
START
  │
  ├──────────────────────────────────────────────────┐
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│ STEP 1: Create Azure Key Vault              │     │
│ ────────────────────────────────────────    │     │
│ Portal → Create Resource → Key Vault        │     │
│ • Name: zense-ai-keyvault                   │     │
│ • Region: Same as Web App                   │     │
│ • Tier: Standard                            │     │
│ • Access: Vault access policy               │     │
│                                             │     │
│ Time: 5-7 minutes                           │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  │ ✓ Key Vault Created                             │
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│ STEP 2: Add Secrets                         │     │
│ ────────────────────────────────────────    │     │
│ Key Vault → Secrets → Generate/Import       │     │
│                                             │     │
│ Add 4 secrets:                              │     │
│ 1. AZURE-TENANT-ID                          │     │
│ 2. AZURE-CLIENT-ID                          │     │
│ 3. AZURE-CLIENT-SECRET                      │     │
│ 4. AZURE-USER-EMAIL                         │     │
│                                             │     │
│ ⚠️  Use HYPHENS not underscores!           │     │
│                                             │     │
│ Time: 5 minutes                             │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  │ ✓ All 4 Secrets Added                           │
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│ STEP 3: Enable Managed Identity             │     │
│ ────────────────────────────────────────    │     │
│ Web App → Identity → System assigned        │     │
│ • Toggle Status to "On"                     │     │
│ • Click Save                                │     │
│ • COPY the Object (principal) ID            │     │
│                                             │     │
│ Example Object ID:                          │     │
│ abc12345-6789-0def-ghij-klmnopqrstuv        │     │
│                                             │     │
│ Time: 2 minutes                             │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  │ ✓ Identity Enabled                              │
  │ ✓ Object ID Copied                              │
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│ STEP 4: Grant Key Vault Access              │     │
│ ────────────────────────────────────────    │     │
│ Key Vault → Access policies → Create        │     │
│                                             │     │
│ Step 1: Permissions                         │     │
│   Secret permissions: Get, List             │     │
│                                             │     │
│ Step 2: Principal                           │     │
│   Paste Object ID → Select Web App          │     │
│                                             │     │
│ Step 3: Skip Application                    │     │
│                                             │     │
│ Step 4: Create                              │     │
│                                             │     │
│ Time: 3 minutes                             │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  │ ✓ Access Policy Created                         │
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│ STEP 5: Configure Web App Settings          │     │
│ ────────────────────────────────────────    │     │
│ Web App → Configuration → Application       │     │
│ Settings → New application setting          │     │
│                                             │     │
│ Add:                                        │     │
│ • Name: KEY_VAULT_NAME                      │     │
│ • Value: zense-ai-keyvault                  │     │
│                                             │     │
│ ⚠️  Click SAVE at top!                     │     │
│ ⚠️  App will restart                       │     │
│                                             │     │
│ Time: 2 minutes                             │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  │ ✓ Configuration Saved                           │
  │ ✓ App Restarted                                 │
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│ STEP 6: Remove Old Secrets (Optional)       │     │
│ ────────────────────────────────────────    │     │
│ Web App → Configuration                     │     │
│                                             │     │
│ Delete if present:                          │     │
│ ✗ AZURE_TENANT_ID                           │     │
│ ✗ AZURE_CLIENT_ID                           │     │
│ ✗ AZURE_CLIENT_SECRET                       │     │
│ ✗ AZURE_USER_EMAIL                          │     │
│                                             │     │
│ Keep:                                       │     │
│ ✓ KEY_VAULT_NAME                            │     │
│                                             │     │
│ Time: 1 minute                              │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  │ ✓ Old Secrets Removed                           │
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│ STEP 7: Deploy Code                         │     │
│ ────────────────────────────────────────    │     │
│ Choose one method:                          │     │
│                                             │     │
│ Option A: Deployment Center                │     │
│   → Connect to GitHub → Save → Deploy      │     │
│                                             │     │
│ Option B: VS Code Extension                │     │
│   → Right-click → Deploy to Web App        │     │
│                                             │     │
│ Option C: Azure CLI                        │     │
│   → az webapp up                           │     │
│                                             │     │
│ Time: 10 minutes                            │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  │ ✓ Code Deployed                                 │
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│ STEP 8: Verify Everything Works             │     │
│ ────────────────────────────────────────    │     │
│ Check:                                      │     │
│ 1. Deployment Center → Logs (Success)      │     │
│ 2. Monitoring → Log stream                 │     │
│    Look for:                                │     │
│    ✅ Key Vault client initialized         │     │
│    ✅ Retrieved secret from Key Vault      │     │
│ 3. Test your application                   │     │
│ 4. Key Vault → Metrics → API Hits          │     │
│                                             │     │
│ Time: 5 minutes                             │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  │ ✓ All Checks Passed                             │
  │                                                   │
  ▼                                                   │
┌─────────────────────────────────────────────┐     │
│             ✅ COMPLETE!                    │     │
│                                             │     │
│ Your secrets are now secure in Key Vault!  │     │
│                                             │     │
│ • Encrypted at rest                         │     │
│ • Accessed via Managed Identity             │     │
│ • Fully audited                             │     │
│ • Enterprise-grade security                 │     │
│                                             │     │
│ Total time: ~30 minutes                     │     │
│ Monthly cost: ~$0.15                        │     │
└─────────────────────────────────────────────┘     │
  │                                                   │
  └───────────────────────────────────────────────────┘
```

---

## Service Interaction Diagram

```
┌────────────────────────────────────────────────────────────┐
│                   Azure Subscription                        │
│                                                             │
│  ┌──────────────────────┐        ┌──────────────────────┐ │
│  │   Azure Key Vault    │        │   Azure Web App      │ │
│  │ zense-ai-keyvault    │◄───────│ zense-ai-platform    │ │
│  │                      │  reads │                      │ │
│  │ Secrets:             │ secrets│ Identity:            │ │
│  │ • AZURE-TENANT-ID    │   via  │ • System Assigned ✓  │ │
│  │ • AZURE-CLIENT-ID    │  HTTPS │ • Object ID: abc123  │ │
│  │ • AZURE-CLIENT-SECRET│        │                      │ │
│  │ • AZURE-USER-EMAIL   │        │ Settings:            │ │
│  │                      │        │ • KEY_VAULT_NAME     │ │
│  │ Access Policies:     │        │                      │ │
│  │ • Web App (Get,List) │        │ Code:                │ │
│  │                      │        │ • getAzureConfig()   │ │
│  └──────────────────────┘        └──────────────────────┘ │
│           ▲                                 │              │
│           │                                 │              │
│           │ Authenticates with              │              │
│           │ Managed Identity                │              │
│           │ (No credentials!)               │              │
│           │                                 │              │
│           └─────────────────────────────────┘              │
│                                                             │
└────────────────────────────────────────────────────────────┘
```

---

## Step-by-Step Progress Tracker

Use this to track your progress:

```
┌───────────────────────────────────────────────────────┐
│ Azure Key Vault Implementation Progress               │
├───────────────────────────────────────────────────────┤
│                                                       │
│ ☐ STEP 1: Create Key Vault (5-7 min)                │
│   ☐ Created Key Vault                               │
│   ☐ Name: zense-ai-keyvault                         │
│   ☐ Region: Same as Web App                         │
│   ☐ Tier: Standard                                  │
│                                                       │
│ ☐ STEP 2: Add Secrets (5 min)                       │
│   ☐ AZURE-TENANT-ID added                           │
│   ☐ AZURE-CLIENT-ID added                           │
│   ☐ AZURE-CLIENT-SECRET added                       │
│   ☐ AZURE-USER-EMAIL added                          │
│   ☐ All secrets enabled                             │
│                                                       │
│ ☐ STEP 3: Enable Managed Identity (2 min)           │
│   ☐ Identity toggled to "On"                        │
│   ☐ Saved successfully                              │
│   ☐ Object ID copied                                │
│                                                       │
│ ☐ STEP 4: Grant Key Vault Access (3 min)            │
│   ☐ Access policy created                           │
│   ☐ Permissions: Get, List                          │
│   ☐ Principal: Web App selected                     │
│   ☐ Policy saved                                    │
│                                                       │
│ ☐ STEP 5: Configure Web App (2 min)                 │
│   ☐ KEY_VAULT_NAME setting added                    │
│   ☐ Configuration saved                             │
│   ☐ App restarted                                   │
│                                                       │
│ ☐ STEP 6: Remove Old Secrets (1 min)                │
│   ☐ Old secrets removed (if any)                    │
│   ☐ Configuration saved again                       │
│                                                       │
│ ☐ STEP 7: Deploy Code (10 min)                      │
│   ☐ Deployment initiated                            │
│   ☐ Deployment completed                            │
│   ☐ No errors in deployment log                     │
│                                                       │
│ ☐ STEP 8: Verify (5 min)                            │
│   ☐ Logs show Key Vault messages                    │
│   ☐ Application works correctly                     │
│   ☐ Key Vault metrics show activity                 │
│                                                       │
│ ☐ COMPLETE! 🎉                                      │
│                                                       │
└───────────────────────────────────────────────────────┘
```

---

## Quick Command Reference

### Check Web App Logs
```bash
az webapp log tail \
  --name zense-ai-platform \
  --resource-group [your-resource-group]
```

### Restart Web App
```bash
az webapp restart \
  --name zense-ai-platform \
  --resource-group [your-resource-group]
```

### List Key Vault Secrets
```bash
az keyvault secret list \
  --vault-name zense-ai-keyvault \
  --output table
```

### Get Secret Value (for testing)
```bash
az keyvault secret show \
  --vault-name zense-ai-keyvault \
  --name AZURE-TENANT-ID \
  --query value -o tsv
```

### Check Web App Identity
```bash
az webapp identity show \
  --name zense-ai-platform \
  --resource-group [your-resource-group]
```

---

## Success Indicators

### ✅ You'll know it's working when you see:

**In Web App Logs:**
```
✅ Azure Key Vault client initialized
✅ Retrieved secret 'AZURE-TENANT-ID' from Key Vault
✅ Retrieved secret 'AZURE-CLIENT-ID' from Key Vault
✅ Retrieved secret 'AZURE-CLIENT-SECRET' from Key Vault
✅ Retrieved secret 'AZURE-USER-EMAIL' from Key Vault
✅ Azure configuration loaded successfully
```

**In Key Vault Metrics:**
- Graph showing API hits
- Successful operations count increasing

**In Your Application:**
- Functions work normally
- Emails send successfully
- No authentication errors

---

## ⚠️ Red Flags (Things to Fix)

### ❌ You need to troubleshoot if you see:

**In Logs:**
```
❌ Failed to initialize Key Vault client
⚠️  Failed to retrieve 'AZURE-TENANT-ID' from Key Vault
📝 Using environment variable 'AZURE_TENANT_ID' (local development)
```
→ This means Key Vault is NOT working, still using fallback

**In Portal:**
- Managed Identity status: **Off** (should be **On**)
- Access policies: Empty (should have your Web App)
- Application settings: Missing `KEY_VAULT_NAME`

**Fix:** Review Steps 3-5 and ensure all were completed

---

## Time Estimates by Experience Level

| Experience Level | Estimated Time |
|-----------------|----------------|
| **First Time** | 45-60 minutes |
| **With Guide** | 25-35 minutes |
| **Experienced** | 15-20 minutes |
| **Expert** | 10-15 minutes |

**Don't rush!** Better to take your time and get it right.

---

## Final Checklist Before Going Live

```
Before you consider the implementation complete:

☑ All 8 steps completed
☑ No error messages in logs
☑ Application functions normally
☑ Key Vault metrics show activity
☑ Old secrets removed from App Settings
☑ Documentation reviewed by team
☑ Access policies documented
☑ Monitoring alerts configured (optional)
☑ Team trained on new process
☑ Rollback plan documented
```

---

**Ready to start?** Open `AZURE_PORTAL_STEPS.md` for detailed instructions!

**Need help?** Refer to the troubleshooting section in each step.

**Questions?** Review `MANAGER_BRIEFING.md` for Q&A.

---

**Last Updated:** January 12, 2026
