# Azure Key Vault Architecture Diagram

## Current Architecture (Before Key Vault)

```
┌─────────────────────────────────────────────────────────────┐
│                     Azure Web App                           │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Application Settings (Configuration)                  │ │
│  │                                                        │ │
│  │  AZURE_TENANT_ID      = 207c3e32-7115...              │ │
│  │  AZURE_CLIENT_ID      = 38da94e2-d602...              │ │
│  │  AZURE_CLIENT_SECRET  = .mo8Q~6x3aT2... (EXPOSED!)   │ │
│  │  AZURE_USER_EMAIL     = zenseai.support@zensar.com    │ │
│  └───────────────────────────────────────────────────────┘ │
│           ↓                                                 │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Next.js Application Code                             │ │
│  │                                                        │ │
│  │  const secret = process.env.AZURE_CLIENT_SECRET       │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

❌ Issues:
  • Secrets visible in Portal
  • Manual rotation requires app restart
  • No audit trail
  • Risk of exposure
```

---

## New Architecture (With Key Vault)

```
┌─────────────────────────────────────────────────────────────────┐
│                        Azure Web App                             │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Identity (Managed Identity)                               │ │
│  │  • System Assigned: ENABLED                                │ │
│  │  • Object ID: abc-123-def-456                              │ │
│  │  • No credentials needed! Azure handles auth               │ │
│  └────────────────────────────────────────────────────────────┘ │
│           ↓                                                      │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Application Settings (Minimal)                            │ │
│  │                                                             │ │
│  │  KEY_VAULT_NAME = zense-ai-keyvault (only this!)          │ │
│  └────────────────────────────────────────────────────────────┘ │
│           ↓                                                      │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Next.js Application Code                                  │ │
│  │                                                             │ │
│  │  import { getAzureConfig } from '@/lib/azureKeyVault';    │ │
│  │  const config = await getAzureConfig();                    │ │
│  │  // config.tenantId, config.clientSecret, etc.            │ │
│  └─────────────────────┬──────────────────────────────────────┘ │
└────────────────────────┼────────────────────────────────────────┘
                         │
                         │ Authenticates using
                         │ Managed Identity
                         │ (No passwords!)
                         ↓
       ┌──────────────────────────────────────────────┐
       │         Azure Key Vault                       │
       │         zense-ai-keyvault                     │
       │                                               │
       │  ┌─────────────────────────────────────────┐ │
       │  │  Access Policies                        │ │
       │  │                                         │ │
       │  │  Web App (abc-123-def-456)            │ │
       │  │    Permissions: Get, List              │ │
       │  └─────────────────────────────────────────┘ │
       │                                               │
       │  ┌─────────────────────────────────────────┐ │
       │  │  Secrets (Encrypted)                    │ │
       │  │                                         │ │
       │  │  🔐 AZURE-TENANT-ID                    │ │
       │  │  🔐 AZURE-CLIENT-ID                    │ │
       │  │  🔐 AZURE-CLIENT-SECRET                │ │
       │  │  🔐 AZURE-USER-EMAIL                   │ │
       │  └─────────────────────────────────────────┘ │
       │                                               │
       │  ┌─────────────────────────────────────────┐ │
       │  │  Audit Logs                             │ │
       │  │  • Who accessed what secret             │ │
       │  │  • When                                 │ │
       │  │  • From where                           │ │
       │  └─────────────────────────────────────────┘ │
       └──────────────────────────────────────────────┘

✅ Benefits:
  • Secrets encrypted and hidden
  • Automatic authentication (Managed Identity)
  • Complete audit trail
  • Easy rotation without app restart
  • Centralized secret management
```

---

## Request Flow Diagram

### Production (Azure Web App)

```
1. User Request
   ↓
2. Next.js API Route
   │
   └─→ getAzureConfig() called
       │
       ├─→ Check cache (1 hour TTL)
       │   │
       │   ├─→ Cache Hit? → Return cached secrets (0ms latency)
       │   │
       │   └─→ Cache Miss?
       │       │
       │       └─→ 3. Azure Key Vault Client
       │           │  (Uses Managed Identity)
       │           │
       │           └─→ 4. Azure Key Vault
       │               │  • Validates identity
       │               │  • Checks access policy
       │               │  • Returns encrypted secrets
       │               │  • Logs access
       │               │
       │               └─→ 5. Decrypt & Return
       │                   │
       │                   └─→ 6. Cache for 1 hour
       │
       └─→ 7. Use secrets in application
           │
           └─→ 8. Send response to user

Total Time:
• First request: ~100-150ms (includes Key Vault call)
• Cached requests: <1ms (instant from memory)
```

### Local Development

```
1. User Request
   ↓
2. Next.js API Route
   │
   └─→ getAzureConfig() called
       │
       ├─→ Detect: Not running on Azure
       │   │
       │   └─→ 3. Read from .env file
       │       │  • AZURE_TENANT_ID
       │       │  • AZURE_CLIENT_ID
       │       │  • AZURE_CLIENT_SECRET
       │       │  • AZURE_USER_EMAIL
       │       │
       │       └─→ 4. Return config
       │
       └─→ 5. Use secrets in application
           │
           └─→ 6. Send response to user

Total Time: <1ms (instant from environment)

Console Output:
📝 Using environment variable 'AZURE_TENANT_ID' (local development)
```

---

## Security Comparison

### Before (Environment Variables)

```
Developer Console:
┌────────────────────────────────────┐
│ Application Settings               │
├────────────────────────────────────┤
│ AZURE_CLIENT_SECRET                │
│ Value: .mo8Q~6x3aT2NxVgGE...       │ ← 😱 Visible!
│ [Show Value] button                │
└────────────────────────────────────┘

Risk Level: HIGH
• Anyone with Portal access can see secrets
• Secrets logged in deployment history
• Exposed in backup configurations
• Manual tracking of access
```

### After (Key Vault)

```
Developer Console:
┌────────────────────────────────────┐
│ Application Settings               │
├────────────────────────────────────┤
│ KEY_VAULT_NAME                     │
│ Value: zense-ai-keyvault           │ ← ✅ Just a name!
└────────────────────────────────────┘

Key Vault Portal:
┌────────────────────────────────────┐
│ Secret: AZURE-CLIENT-SECRET        │
├────────────────────────────────────┤
│ Value: •••••••••••••••••••         │ ← 🔒 Always hidden!
│ [Show Secret] (Requires extra      │
│  permission & gets audited)        │
└────────────────────────────────────┘

Risk Level: LOW
• Secrets never visible in App Settings
• Access requires additional permissions
• Every access is logged and audited
• Automatic encryption at rest
```

---

## Cost Breakdown Visualization

```
Monthly Cost: ~$0.15 - $0.30

┌─────────────────────────────────────────────────────┐
│                 Cost Components                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Key Vault Creation         $0.00  ████            │
│  (No charge)                                        │
│                                                     │
│  Operations (50K/month)     $0.15  ████████████    │
│  @ $0.03 per 10K                                    │
│                                                     │
│  Advanced Operations        $0.00  ████            │
│  (Not used)                                         │
│                                                     │
│  Certificate Renewals       $0.00  ████            │
│  (Not used)                                         │
│                                                     │
│  HSM Keys                   $0.00  ████            │
│  (Not used)                                         │
│                                                     │
├─────────────────────────────────────────────────────┤
│  TOTAL PER MONTH           ~$0.15                   │
└─────────────────────────────────────────────────────┘

For Context:
• 1 cup of coffee: ~$5.00
• Key Vault security: ~$0.15
• ROI: Priceless! ✨
```

---

## Timeline Visualization

```
Setup & Deployment Timeline

Week 0: ✅ Implementation (COMPLETE)
├─ Day 1: Code changes & testing (2 hours)
├─ Day 2: Documentation (1 hour)
└─ Day 3: Local testing (1 hour)

Week 1: 🎯 Azure Setup (Next Step)
├─ Step 1: Create Key Vault (5 min)
├─ Step 2: Add secrets (5 min)
├─ Step 3: Enable Managed Identity (2 min)
├─ Step 4: Grant access (3 min)
└─ Step 5: Configure Web App (2 min)
   Total: ~15-20 minutes

Week 1: 🚀 Deployment
├─ Step 1: Deploy code (5-10 min)
├─ Step 2: Verify logs (5 min)
└─ Step 3: Test functionality (5 min)
   Total: ~15-20 minutes

Week 2: 📊 Monitoring
├─ Review Key Vault metrics
├─ Check audit logs
└─ Validate everything working

Total Timeline: ~1-2 hours spread over 2 weeks
```

---

## Access Control Matrix

```
Who Can Access What?

┌──────────────────┬──────────────┬──────────────┬──────────────┐
│     User Role    │ View Secrets │ Use Secrets  │ Manage Vault │
├──────────────────┼──────────────┼──────────────┼──────────────┤
│  Web App         │      ✅      │      ✅      │      ❌      │
│  (Managed ID)    │   Via API    │   Via API    │              │
├──────────────────┼──────────────┼──────────────┼──────────────┤
│  Key Vault       │      ✅      │      ❌      │      ✅      │
│  Administrator   │  (Audited)   │              │              │
├──────────────────┼──────────────┼──────────────┼──────────────┤
│  Developers      │      ❌      │      ❌      │      ❌      │
│                  │   (No access │              │              │
│                  │   by default)│              │              │
├──────────────────┼──────────────┼──────────────┼──────────────┤
│  Support Team    │      ❌      │      ❌      │      ❌      │
│                  │   (No access │              │              │
│                  │   by default)│              │              │
└──────────────────┴──────────────┴──────────────┴──────────────┘

Principle of Least Privilege ✅
Only the Web App needs access to secrets!
```

---

## Performance Impact

```
Without Caching:
┌────────────────────────────────────────────────────┐
│  Request 1: App → Key Vault (100ms)               │
│  Request 2: App → Key Vault (100ms)               │
│  Request 3: App → Key Vault (100ms)               │
│  ...                                               │
│  Request 100: App → Key Vault (100ms)             │
│                                                    │
│  Total latency: 100ms × 100 = 10,000ms (10 sec)   │
│  Key Vault calls: 100 × 4 secrets = 400 calls     │
│  Cost: ~$0.012                                     │
└────────────────────────────────────────────────────┘

With Caching (Implemented):
┌────────────────────────────────────────────────────┐
│  Request 1: App → Key Vault (100ms) ← Cache MISS  │
│  Request 2: App → Cache (<1ms)      ← Cache HIT   │
│  Request 3: App → Cache (<1ms)      ← Cache HIT   │
│  ...                                               │
│  Request 100: App → Cache (<1ms)    ← Cache HIT   │
│                                                    │
│  Total latency: 100ms + (99 × <1ms) ≈ 100ms      │
│  Key Vault calls: 4 secrets = 4 calls             │
│  Cost: ~$0.0001                                    │
└────────────────────────────────────────────────────┘

Improvement:
• 99% reduction in Key Vault calls
• 99% reduction in latency
• 99% reduction in cost
```

---

**Use these diagrams when presenting to your manager to clearly explain:**
1. How the system works
2. Security improvements
3. Cost impact (minimal!)
4. Implementation timeline
5. Performance benefits
