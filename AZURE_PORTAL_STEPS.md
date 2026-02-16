# Azure Portal Configuration Guide
## Complete Step-by-Step Instructions with Visual Guidance

**Estimated Time:** 20-25 minutes  
**Prerequisites:** Azure subscription with Contributor or Owner access

---

## 📋 Overview of Azure Portal Changes

You need to make changes in **3 Azure services:**

1. ✅ **Azure Key Vault** - Create and configure secret storage
2. ✅ **Azure Web App** - Enable Managed Identity and configure settings
3. ✅ **Key Vault Access Policies** - Grant Web App permission to read secrets

---

## STEP 1: Create Azure Key Vault (5-7 minutes)

### 1.1 Navigate to Create Key Vault

1. **Login to Azure Portal:** https://portal.azure.com
2. Click **"+ Create a resource"** (top left)
3. In the search box, type: **"Key Vault"**
4. Click on **"Key Vault"** from Microsoft
5. Click **"Create"** button

**Visual Guide:**
```
┌─────────────────────────────────────────┐
│  🔍 Search (Ctrl+/)                     │
│  Type: Key Vault                        │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│  Key Vault                              │
│  Microsoft                              │
│  [Create ▼] [Learn more]              │
└─────────────────────────────────────────┘
```

---

### 1.2 Configure Basic Settings

**Tab: Basics**

Fill in the following fields:

| Field | Value | Notes |
|-------|-------|-------|
| **Subscription** | [Your subscription] | Select your active subscription |
| **Resource Group** | [Same as Web App] | Use existing or create new |
| **Key Vault Name** | `zense-ai-keyvault` | Must be globally unique! |
| **Region** | [Same as Web App] | e.g., East US, West Europe |
| **Pricing Tier** | **Standard** | (NOT Premium for this use case) |

**Important Notes:**
- ⚠️ Key Vault name must be **globally unique** across all Azure
- ⚠️ If `zense-ai-keyvault` is taken, try: `zenseai-kv-prod`, `zense-secrets-2026`, etc.
- ⚠️ Use the **same region** as your Web App for best performance
- ⚠️ Choose **Standard tier** (Premium is for HSM keys, not needed)

**Visual Guide:**
```
Basics Tab:
┌────────────────────────────────────────────────┐
│ Project Details                                │
│ Subscription: [Your subscription ▼]           │
│ Resource group: [zense-ai-rg     ▼]           │
│                                                │
│ Instance Details                               │
│ Key vault name: [zense-ai-keyvault]           │
│ Region: [East US               ▼]             │
│ Pricing tier: [Standard        ▼]  ← Choose this │
│                                                │
│ Recovery Options (keep defaults)               │
│ ☑ Enable soft delete (90 days)               │
│ ☐ Enable purge protection                    │
└────────────────────────────────────────────────┘
```

---

### 1.3 Configure Access

**Tab: Access configuration**

**Important:** Choose the correct access model

| Field | Value | Why |
|-------|-------|-----|
| **Permission model** | **Vault access policy** | Easier to manage, recommended |

Leave other settings as default:
- Networking: Allow public access (or configure as needed)
- Tags: (optional, add if your organization requires)

**Visual Guide:**
```
Access configuration Tab:
┌────────────────────────────────────────────────┐
│ Permission model                               │
│ ○ Azure role-based access control (RBAC)     │
│ ● Vault access policy           ← Select this │
│                                                │
│ Access policies                                │
│ [We'll configure this later]                   │
└────────────────────────────────────────────────┘
```

Click **"Review + create"**

---

### 1.4 Create the Key Vault

1. Review your settings
2. Click **"Create"**
3. Wait for deployment (usually 30-60 seconds)
4. Click **"Go to resource"** when deployment completes

**Visual Guide:**
```
Deployment Status:
┌────────────────────────────────────────────────┐
│ ✓ Your deployment is complete                 │
│                                                │
│ Deployment name: Microsoft.KeyVault-...        │
│ Subscription: [Your subscription]              │
│ Resource group: zense-ai-rg                    │
│                                                │
│ [Go to resource]  [Download deployment report] │
└────────────────────────────────────────────────┘
```

---

## STEP 2: Add Secrets to Key Vault (5 minutes)

### 2.1 Navigate to Secrets

In your Key Vault resource:

1. In the left menu, find **"Objects"** section
2. Click on **"Secrets"**
3. Click **"+ Generate/Import"** (top left)

**Visual Guide:**
```
Key Vault: zense-ai-keyvault
┌────────────────────────────────────────────────┐
│ Left Menu:                                     │
│                                                │
│ Overview                                       │
│ Activity log                                   │
│ Access control (IAM)                           │
│ Tags                                           │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━            │
│ Objects                                        │
│   🔑 Keys                                      │
│   📄 Secrets              ← Click here         │
│   📜 Certificates                              │
└────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────┐
│ Secrets                                        │
│ [+ Generate/Import]  [↻ Refresh]             │
│                                                │
│ No secrets found                               │
└────────────────────────────────────────────────┘
```

---

### 2.2 Add Secret #1: AZURE-TENANT-ID

Fill in the form:

| Field | Value |
|-------|-------|
| **Upload options** | Manual |
| **Name** | `AZURE-TENANT-ID` |
| **Value** | `207c3e32-7115-4ed3-8a55-22f7edb77dc9` |
| **Content type** | (leave empty) |
| **Set activation date** | ☐ (unchecked) |
| **Set expiration date** | ☐ (unchecked) |
| **Enabled** | ☑ Yes (checked) |

Click **"Create"**

**⚠️ Important:** Use **HYPHENS** not underscores in secret names!
- ✅ Correct: `AZURE-TENANT-ID`
- ❌ Wrong: `AZURE_TENANT_ID`

**Visual Guide:**
```
Create a secret:
┌────────────────────────────────────────────────┐
│ Upload options: [Manual           ▼]          │
│                                                │
│ Name: [AZURE-TENANT-ID                    ]   │
│                                                │
│ Value: [207c3e32-7115-4ed3-8a55-22f7edb77dc9] │
│                                                │
│ Content type (optional): [                 ]   │
│                                                │
│ ☐ Set activation date                         │
│ ☐ Set expiration date                         │
│ ☑ Enabled                                     │
│                                                │
│ [Create]  [Cancel]                            │
└────────────────────────────────────────────────┘
```

---

### 2.3 Add Secret #2: AZURE-CLIENT-ID

Repeat the process:

Click **"+ Generate/Import"** again

| Field | Value |
|-------|-------|
| **Upload options** | Manual |
| **Name** | `AZURE-CLIENT-ID` |
| **Value** | `38da94e2-d602-4281-b8fc-31bc5cf986ad` |
| **Enabled** | ☑ Yes |

Click **"Create"**

---

### 2.4 Add Secret #3: AZURE-CLIENT-SECRET

Click **"+ Generate/Import"** again

| Field | Value |
|-------|-------|
| **Upload options** | Manual |
| **Name** | `AZURE-CLIENT-SECRET` |
| **Value** | `.mo8Q~6x3aT2NxVgGEQAobzoQ9.WtSKpog1xwbzi` |
| **Enabled** | ☑ Yes |

Click **"Create"**

**🔒 Security Note:** This is the most sensitive secret. Make sure it's correct!

---

### 2.5 Add Secret #4: AZURE-USER-EMAIL

Click **"+ Generate/Import"** again

| Field | Value |
|-------|-------|
| **Upload options** | Manual |
| **Name** | `AZURE-USER-EMAIL` |
| **Value** | `zenseai.support@zensar.com` |
| **Enabled** | ☑ Yes |

Click **"Create"**

---

### 2.6 Verify All Secrets Added

You should now see all 4 secrets in the list:

**Visual Guide:**
```
Secrets:
┌────────────────────────────────────────────────────────────┐
│ [+ Generate/Import]  [↻ Refresh]  [🗑️ Delete]            │
├────────────────────────────────────────────────────────────┤
│ Name                    │ Status   │ Content Type │ ...   │
├────────────────────────────────────────────────────────────┤
│ AZURE-CLIENT-ID         │ Enabled  │ -            │ ...   │
│ AZURE-CLIENT-SECRET     │ Enabled  │ -            │ ...   │
│ AZURE-TENANT-ID         │ Enabled  │ -            │ ...   │
│ AZURE-USER-EMAIL        │ Enabled  │ -            │ ...   │
└────────────────────────────────────────────────────────────┘
```

✅ **Checkpoint:** You should have exactly 4 secrets listed

---

## STEP 3: Enable Managed Identity on Web App (2 minutes)

### 3.1 Navigate to Your Web App

1. In Azure Portal, search for your Web App name (e.g., `zense-ai-platform`)
2. Click on your Web App to open it

**Visual Guide:**
```
┌─────────────────────────────────────────┐
│  🔍 Search resources, services...       │
│  Type: zense-ai-platform                │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│  App Services                           │
│  zense-ai-platform                      │
│  [Click to open]                        │
└─────────────────────────────────────────┘
```

---

### 3.2 Enable System-Assigned Managed Identity

1. In left menu, scroll down to **"Settings"** section
2. Click on **"Identity"**
3. On the **"System assigned"** tab:
   - Toggle **Status** to **On**
   - Click **"Save"** at the top
4. Click **"Yes"** on the confirmation dialog

**Visual Guide:**
```
Web App: zense-ai-platform
┌────────────────────────────────────────────────┐
│ Left Menu:                                     │
│ Overview                                       │
│ Activity log                                   │
│ ...                                            │
│ Settings                                       │
│   Configuration                                │
│   Identity                 ← Click here        │
│   Backups                                      │
└────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────┐
│ Identity                                       │
│ ┌─────────────────────────────────────────┐   │
│ │ System assigned  User assigned          │   │
│ └─────────────────────────────────────────┘   │
│                                                │
│ Status: ○ Off   ● On          ← Toggle to On  │
│                                                │
│ Object (principal) ID:                         │
│ abc12345-6789-0def-ghij-klmnopqrstuv          │
│ [Copy icon]                    ← COPY THIS!   │
│                                                │
│ [Save]  [Discard]                             │
└────────────────────────────────────────────────┘
```

---

### 3.3 Copy the Object ID

**IMPORTANT:** After saving, you'll see an **Object (principal) ID**

1. **Copy this ID** - you'll need it in the next step
2. Save it somewhere temporarily (Notepad, etc.)

Example: `abc12345-6789-0def-ghij-klmnopqrstuv`

**Visual Guide:**
```
✓ Saved successfully

Object (principal) ID:
┌────────────────────────────────────────────────┐
│ abc12345-6789-0def-ghij-klmnopqrstuv  [📋]    │ ← Click to copy
└────────────────────────────────────────────────┘
```

✅ **Checkpoint:** You have copied the Object ID

---

## STEP 4: Grant Key Vault Access to Web App (3 minutes)

### 4.1 Return to Key Vault

1. Navigate back to your Key Vault (`zense-ai-keyvault`)
2. In the left menu, click on **"Access policies"**
3. Click **"+ Create"** button

**Visual Guide:**
```
Key Vault: zense-ai-keyvault
┌────────────────────────────────────────────────┐
│ Left Menu:                                     │
│ Overview                                       │
│ Activity log                                   │
│ Access control (IAM)                           │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━            │
│ Settings                                       │
│   Access policies          ← Click here        │
│   Networking                                   │
└────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────┐
│ Access policies                                │
│ [+ Create]  [↻ Refresh]                       │
│                                                │
│ Application: 1 policy                          │
│ (Your user account may be listed here)        │
└────────────────────────────────────────────────┘
```

---

### 4.2 Configure Permissions (Step 1 of 4)

**Tab: Permissions**

Under **Secret permissions**, select:
- ☑ **Get** (check this)
- ☑ **List** (check this)

Leave everything else unchecked.

**Visual Guide:**
```
Create an access policy - Step 1: Permissions
┌────────────────────────────────────────────────┐
│ Configure from template (optional):            │
│ [Select a template        ▼]                  │
│                                                │
│ Key permissions (0 selected)                   │
│ ☐ Get  ☐ List  ☐ Update  ...                 │
│                                                │
│ Secret permissions (2 selected)  ← This one!   │
│ ☑ Get          ☑ List                         │
│ ☐ Set          ☐ Delete                       │
│ ☐ Recover      ☐ Backup                       │
│ ☐ Restore      ☐ Purge                        │
│                                                │
│ Certificate permissions (0 selected)           │
│ ☐ Get  ☐ List  ☐ Update  ...                 │
│                                                │
│ [Next: Principal >]                            │
└────────────────────────────────────────────────┘
```

Click **"Next: Principal >"**

---

### 4.3 Select Principal (Step 2 of 4)

**Tab: Principal**

1. Click in the search box
2. **Paste the Object ID** you copied in Step 3.3
3. Your Web App should appear in the results
4. Click on your Web App name to select it
5. Click **"Next"**

**Visual Guide:**
```
Create an access policy - Step 2: Principal
┌────────────────────────────────────────────────┐
│ Select principal                               │
│ [Paste Object ID here...               ]  [↻] │
│                                                │
│ Search results:                                │
│ ┌────────────────────────────────────────────┐│
│ │ ✓ zense-ai-platform                        ││ ← Click this
│ │   Type: Service Principal                  ││
│ │   Object ID: abc12345-6789-0def-...        ││
│ └────────────────────────────────────────────┘│
│                                                │
│ Selected:                                      │
│ • zense-ai-platform                           │
│                                                │
│ [< Previous]  [Next: Application(optional) >] │
└────────────────────────────────────────────────┘
```

Click **"Next >"**

---

### 4.4 Skip Application (Step 3 of 4)

**Tab: Application (optional)**

Leave this blank - not needed for our use case.

Click **"Next >"**

---

### 4.5 Review and Create (Step 4 of 4)

**Tab: Review + create**

Review your settings:
- Permissions: Get, List (Secrets)
- Principal: zense-ai-platform
- Application: None

Click **"Create"**

**Visual Guide:**
```
Create an access policy - Step 4: Review + create
┌────────────────────────────────────────────────┐
│ Review                                         │
│                                                │
│ Permissions:                                   │
│ • Secret permissions: Get, List                │
│                                                │
│ Principal:                                     │
│ • Name: zense-ai-platform                     │
│ • Type: Service Principal                     │
│ • Object ID: abc12345-6789-0def-...           │
│                                                │
│ Application: None                              │
│                                                │
│ [< Previous]  [Create]                        │
└────────────────────────────────────────────────┘
```

---

### 4.6 Verify Access Policy Created

After creation, you should see your Web App listed:

**Visual Guide:**
```
Access policies:
┌─────────────────────────────────────────────────────────┐
│ [+ Create]  [↻ Refresh]  [🗑️ Delete]                  │
├─────────────────────────────────────────────────────────┤
│ Application              │ Permissions                  │
├─────────────────────────────────────────────────────────┤
│ zense-ai-platform        │ Secret: Get, List            │
│ (Service Principal)      │                              │
└─────────────────────────────────────────────────────────┘
```

✅ **Checkpoint:** Access policy created successfully

---

## STEP 5: Configure Web App Settings (2 minutes)

### 5.1 Navigate to Web App Configuration

1. Go back to your Web App (`zense-ai-platform`)
2. In left menu, click **"Configuration"** (under Settings)
3. Go to **"Application settings"** tab
4. Click **"+ New application setting"**

**Visual Guide:**
```
Web App: zense-ai-platform
┌────────────────────────────────────────────────┐
│ Left Menu:                                     │
│ Settings                                       │
│   Configuration            ← Click here        │
│   Identity                                     │
└────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────┐
│ Configuration                                  │
│ ┌─────────────────────────────────────────┐   │
│ │ Application settings  Connection strings│   │
│ └─────────────────────────────────────────┘   │
│                                                │
│ [+ New application setting]  [↻ Refresh]      │
│                                                │
│ Existing settings (if any):                    │
│ • WEBSITE_NODE_DEFAULT_VERSION                 │
│ • ...                                          │
└────────────────────────────────────────────────┘
```

---

### 5.2 Add KEY_VAULT_NAME Setting

Fill in the form:

| Field | Value |
|-------|-------|
| **Name** | `KEY_VAULT_NAME` |
| **Value** | `zense-ai-keyvault` |
| **Deployment slot setting** | ☐ (unchecked) |

Click **"OK"**

**Visual Guide:**
```
Add/Edit application setting:
┌────────────────────────────────────────────────┐
│ Name:  [KEY_VAULT_NAME                    ]   │
│                                                │
│ Value: [zense-ai-keyvault                 ]   │
│                                                │
│ ☐ Deployment slot setting                     │
│                                                │
│ [OK]  [Cancel]                                │
└────────────────────────────────────────────────┘
```

---

### 5.3 Save Configuration

**IMPORTANT:** Don't forget this step!

1. Click **"Save"** button at the top of the Configuration page
2. Click **"Continue"** on the warning dialog

**Visual Guide:**
```
Configuration:
┌────────────────────────────────────────────────┐
│ [Save]  [Discard]  [↻ Refresh]               │ ← Click Save
│                                                │
│ Application settings:                          │
│ • KEY_VAULT_NAME = zense-ai-keyvault          │
│ • WEBSITE_NODE_DEFAULT_VERSION = 18            │
└────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────┐
│ ⚠️  Confirmation                               │
│                                                │
│ Your app will be restarted with the new       │
│ configuration.                                 │
│                                                │
│ [Continue]  [Cancel]                          │
└────────────────────────────────────────────────┘
```

The Web App will restart automatically (takes ~10-30 seconds).

✅ **Checkpoint:** Configuration saved and app restarted

---

## STEP 6: Remove Old Secrets (Optional but Recommended)

### 6.1 Check for Existing Secrets

In your Web App **Configuration → Application settings**, check if you have:
- `AZURE_TENANT_ID`
- `AZURE_CLIENT_ID`
- `AZURE_CLIENT_SECRET`
- `AZURE_USER_EMAIL`

### 6.2 Remove Them (if present)

For each one:
1. Click the **three dots** (⋯) on the right
2. Select **"Delete"**
3. Click **"Save"** at the top

**Why?** These are no longer needed since we're using Key Vault now.

**Visual Guide:**
```
Application settings:
┌─────────────────────────────────────────────────────────┐
│ Name                    │ Value              │ ⋯       │
├─────────────────────────────────────────────────────────┤
│ AZURE_TENANT_ID         │ 207c3e...          │ ⋯ [Delete] ← Remove
│ AZURE_CLIENT_SECRET     │ .mo8Q~...          │ ⋯ [Delete] ← Remove
│ KEY_VAULT_NAME          │ zense-ai-keyvault  │ ⋯       ← Keep!
└─────────────────────────────────────────────────────────┘
```

**Final Application Settings should only have:**
- ✅ `KEY_VAULT_NAME`
- ✅ System settings (WEBSITE_*, etc.)
- ❌ No AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET

---

## STEP 7: Deploy Your Code (10 minutes)

### 7.1 Option A: Deploy via Deployment Center (Recommended)

If using GitHub/Git:

1. Web App → **Deployment Center**
2. Select your source: **GitHub** (or other)
3. Authorize and select:
   - Organization
   - Repository
   - Branch (e.g., `main`)
4. Click **"Save"**
5. Wait for deployment to complete

**Visual Guide:**
```
Deployment Center:
┌────────────────────────────────────────────────┐
│ Settings  Logs  FTPS credentials               │
│                                                │
│ Source: [GitHub                         ▼]    │
│ Organization: [your-org                 ▼]    │
│ Repository: [zense-ai-platform-videos   ▼]    │
│ Branch: [main                           ▼]    │
│                                                │
│ Build provider: [App Service build      ▼]    │
│                                                │
│ [Save]                                         │
└────────────────────────────────────────────────┘
```

Monitor deployment:
- Go to **"Logs"** tab
- Watch for: ✓ Deployment successful

---

### 7.2 Option B: Deploy via VS Code

1. Open VS Code with your project
2. Install **"Azure App Service"** extension (if not installed)
3. Right-click on `frontend` folder
4. Select **"Deploy to Web App..."**
5. Select your subscription and Web App
6. Confirm deployment

---

### 7.3 Option C: Deploy via Azure CLI

```bash
# Login to Azure
az login

# Navigate to frontend folder
cd "frontend"

# Build the application
npm run build

# Deploy to Web App
az webapp up --name zense-ai-platform --resource-group [your-rg]
```

---

## STEP 8: Verify Everything Works (5 minutes)

### 8.1 Check Deployment Status

1. Web App → **Deployment Center** → **Logs**
2. Verify latest deployment shows: ✓ Success

---

### 8.2 Check Application Logs

1. Web App → **Monitoring** → **Log stream**
2. Look for these success messages:

```
✅ Azure Key Vault client initialized
✅ Retrieved secret 'AZURE-TENANT-ID' from Key Vault
✅ Retrieved secret 'AZURE-CLIENT-ID' from Key Vault
✅ Retrieved secret 'AZURE-CLIENT-SECRET' from Key Vault
✅ Retrieved secret 'AZURE-USER-EMAIL' from Key Vault
✅ Azure configuration loaded successfully
```

**Visual Guide:**
```
Log stream:
┌────────────────────────────────────────────────┐
│ [Connected]                                    │
│                                                │
│ 2026-01-12T10:30:45.123Z INFO  Application    │
│ starting...                                    │
│ 2026-01-12T10:30:45.456Z INFO  ✅ Azure Key  │
│ Vault client initialized                       │
│ 2026-01-12T10:30:45.789Z INFO  ✅ Retrieved  │
│ secret 'AZURE-TENANT-ID' from Key Vault       │
│ ...                                            │
│ 2026-01-12T10:30:46.012Z INFO  ✅ Azure      │
│ configuration loaded successfully              │
└────────────────────────────────────────────────┘
```

---

### 8.3 Test Your Application

1. Navigate to your Web App URL: `https://zense-ai-platform.azurewebsites.net`
2. Test the functionality (send password email, etc.)
3. Verify it works correctly

---

### 8.4 Check Key Vault Metrics

1. Go to Key Vault → **Monitoring** → **Metrics**
2. Add metric: **"Total Service Api Hits"**
3. You should see API calls when your app runs

**Visual Guide:**
```
Metrics:
┌────────────────────────────────────────────────┐
│ Metric: Total Service Api Hits                 │
│                                                │
│     │                                          │
│  10 │     ╱╲                                   │
│   5 │   ╱    ╲                                 │
│   0 │─────────────────────────────────────     │
│     └──────────────────────────────────        │
│       10:30  10:35  10:40  10:45  (time)      │
│                                                │
│ ✓ Your app is calling Key Vault!              │
└────────────────────────────────────────────────┘
```

---

## ✅ Verification Checklist

After completing all steps, verify:

### Key Vault
- ☑ Key Vault created: `zense-ai-keyvault`
- ☑ 4 secrets added with correct names (using hyphens)
- ☑ All secrets are "Enabled"

### Web App Identity
- ☑ System-assigned Managed Identity enabled
- ☑ Object ID copied and saved

### Access Policy
- ☑ Access policy created for Web App
- ☑ Permissions: Get, List (Secrets)
- ☑ Principal: Your Web App

### Web App Configuration
- ☑ Application setting added: `KEY_VAULT_NAME`
- ☑ Old secrets removed (AZURE_TENANT_ID, etc.)
- ☑ Configuration saved and app restarted

### Deployment
- ☑ Code deployed successfully
- ☑ Logs show: "✅ Retrieved secret from Key Vault"
- ☑ Application works correctly

### Metrics
- ☑ Key Vault shows API activity
- ☑ No error messages in logs

---

## 🚨 Troubleshooting Common Issues

### Issue 1: "DefaultAzureCredential authentication failed"

**Symptoms:** Logs show authentication errors

**Solutions:**
1. Verify Managed Identity is **enabled** and **saved**
2. Restart the Web App:
   - Web App → Overview → **Restart** button
3. Wait 2-3 minutes for identity to propagate

---

### Issue 2: "Secret not found"

**Symptoms:** Error: "Secret 'AZURE-TENANT-ID' not found"

**Solutions:**
1. Check secret names use **hyphens** (not underscores)
2. Verify all 4 secrets exist in Key Vault
3. Check secrets are **Enabled** (not disabled)

---

### Issue 3: "Access denied to Key Vault"

**Symptoms:** Error: "The user, group or application does not have access"

**Solutions:**
1. Verify Access Policy exists
2. Check Principal matches Web App's Object ID
3. Confirm permissions include **Get** and **List**
4. Try recreating the Access Policy

---

### Issue 4: "Still using environment variables"

**Symptoms:** Logs show "📝 Using environment variable" instead of Key Vault

**Solutions:**
1. Check `KEY_VAULT_NAME` is set in Application Settings
2. Verify Managed Identity is enabled
3. Restart Web App
4. Check logs for initialization errors

---

### Issue 5: "App not starting after deployment"

**Symptoms:** Application fails to start

**Solutions:**
1. Check Application logs for error messages
2. Verify `package.json` has correct start script
3. Ensure Node.js version matches (`WEBSITE_NODE_DEFAULT_VERSION`)
4. Try redeploying the code

---

## 📊 Azure Portal Summary

### Resources Created/Modified:

| Resource | Action | Details |
|----------|--------|---------|
| **Key Vault** | Created | `zense-ai-keyvault` |
| **Secrets** | Created | 4 secrets added |
| **Web App Identity** | Enabled | System-assigned |
| **Access Policy** | Created | Web App → Key Vault |
| **App Settings** | Modified | Added `KEY_VAULT_NAME` |

---

## 📞 Support

If you encounter issues not covered in troubleshooting:

1. Check **Application Insights** (if enabled) for detailed errors
2. Review **Key Vault Diagnostic Logs**
3. Verify all steps were completed in order
4. Check Azure Service Health for any outages

---

## 🎉 Congratulations!

You've successfully configured Azure Key Vault integration! Your application secrets are now:

- 🔒 Encrypted and secure
- 📊 Fully audited
- 🔑 Accessed via Managed Identity
- ✅ Enterprise-grade security

**Total time invested:** ~20-30 minutes  
**Security improvement:** Significant!  
**Monthly cost:** ~$0.15-0.30

---

**Last Updated:** January 12, 2026  
**Prepared by:** Development Team
