#!/bin/bash

# Azure Key Vault Setup Script for Local Development
# This script adds secrets to your existing Key Vault

echo "🔧 Azure Key Vault Setup for Local Development"
echo "=============================================="
echo ""

KEY_VAULT_NAME="zenseai-platform-videos"

echo "📝 Key Vault: $KEY_VAULT_NAME"
echo ""

# Check if logged in
echo "1️⃣  Checking Azure CLI login..."
if ! az account show > /dev/null 2>&1; then
    echo "❌ Not logged in to Azure CLI"
    echo "   Please run: az login"
    exit 1
fi

echo "✅ Logged in as: $(az account show --query user.name -o tsv)"
echo ""

# Check if Key Vault exists
echo "2️⃣  Checking Key Vault..."
if ! az keyvault show --name $KEY_VAULT_NAME > /dev/null 2>&1; then
    echo "❌ Key Vault '$KEY_VAULT_NAME' not found"
    exit 1
fi

echo "✅ Key Vault found"
echo ""

# Add secrets
echo "3️⃣  Adding secrets to Key Vault..."
echo ""

# Note: Using hyphens in secret names (Azure Key Vault requirement)
echo "   Adding AZURE-TENANT-ID..."
az keyvault secret set \
    --vault-name $KEY_VAULT_NAME \
    --name "AZURE-TENANT-ID" \
    --value "207c3e32-7115-4ed3-8a55-22f7edb77dc9" \
    > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo "   ✅ AZURE-TENANT-ID added"
else
    echo "   ⚠️  Failed to add AZURE-TENANT-ID (may need permissions)"
fi

echo "   Adding AZURE-CLIENT-ID..."
az keyvault secret set \
    --vault-name $KEY_VAULT_NAME \
    --name "AZURE-CLIENT-ID" \
    --value "38da94e2-d602-4281-b8fc-31bc5cf986ad" \
    > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo "   ✅ AZURE-CLIENT-ID added"
else
    echo "   ⚠️  Failed to add AZURE-CLIENT-ID (may need permissions)"
fi

echo "   Adding AZURE-CLIENT-SECRET..."
az keyvault secret set \
    --vault-name $KEY_VAULT_NAME \
    --name "AZURE-CLIENT-SECRET" \
    --value ".mo8Q~6x3aT2NxVgGEQAobzoQ9.WtSKpog1xwbzi" \
    > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo "   ✅ AZURE-CLIENT-SECRET added"
else
    echo "   ⚠️  Failed to add AZURE-CLIENT-SECRET (may need permissions)"
fi

echo "   Adding AZURE-USER-EMAIL..."
az keyvault secret set \
    --vault-name $KEY_VAULT_NAME \
    --name "AZURE-USER-EMAIL" \
    --value "zenseai.support@zensar.com" \
    > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo "   ✅ AZURE-USER-EMAIL added"
else
    echo "   ⚠️  Failed to add AZURE-USER-EMAIL (may need permissions)"
fi

echo ""
echo "4️⃣  Verifying secrets..."
echo ""

SECRET_COUNT=$(az keyvault secret list --vault-name $KEY_VAULT_NAME --query "length([])" -o tsv 2>/dev/null)

if [ "$SECRET_COUNT" = "4" ]; then
    echo "✅ All 4 secrets added successfully!"
    echo ""
    echo "📋 Secrets in Key Vault:"
    az keyvault secret list --vault-name $KEY_VAULT_NAME --query "[].name" -o table
else
    echo "⚠️  Only $SECRET_COUNT secrets found (expected 4)"
    echo ""
    echo "You may need Key Vault permissions. Run:"
    echo "az role assignment create --role \"Key Vault Secrets Officer\" --assignee <your-email> --scope /subscriptions/d34b7022-c78a-4db8-a1a0-5abebe2faed1/resourceGroups/CHATGPT-DEPLOYMENT/providers/Microsoft.KeyVault/vaults/zenseai-platform-videos"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Make sure .env has: USE_KEY_VAULT_LOCALLY=true"
echo "2. Restart your Next.js app: npm run dev"
echo "3. Look for: ✅ Retrieved secret from Key Vault"
