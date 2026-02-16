/**
 * Azure Key Vault Configuration
 * 
 * This module handles retrieving secrets from Azure Key Vault using:
 * 1. Managed Identity (for production on Azure Web App)
 * 2. Azure CLI login (for local development - if logged in with 'az login')
 * 3. Environment variables (fallback for local development without Azure CLI)
 */

import { SecretClient } from "@azure/keyvault-secrets";
import { DefaultAzureCredential } from "@azure/identity";

// Key Vault configuration
const KEY_VAULT_NAME = process.env.KEY_VAULT_NAME || "zense-ai-keyvault";
const keyVaultUrl = `https://${KEY_VAULT_NAME}.vault.azure.net`;

// Environment detection
const isProduction = process.env.NODE_ENV === "production";
const isAzure = process.env.WEBSITE_INSTANCE_ID !== undefined; // Azure Web App specific
const useKeyVault = process.env.USE_KEY_VAULT_LOCALLY === "true" || isAzure; // Allow local Key Vault access

// Cache for secrets to avoid repeated Key Vault calls
const secretCache = new Map();
const CACHE_TTL = 3600000; // 1 hour in milliseconds

/**
 * Initialize Key Vault client with Managed Identity or Azure CLI credentials
 */
let secretClient = null;

function getSecretClient() {
  if (!secretClient && useKeyVault) {
    try {
      // DefaultAzureCredential will try in this order:
      // 1. Managed Identity (on Azure Web App)
      // 2. Azure CLI credentials (if logged in with 'az login')
      // 3. Visual Studio Code credentials
      // 4. Other authentication methods
      const credential = new DefaultAzureCredential();
      secretClient = new SecretClient(keyVaultUrl, credential);
      console.log("✅ Azure Key Vault client initialized");
      if (!isAzure) {
        console.log("🔑 Using Azure CLI or local credentials for Key Vault access");
      }
    } catch (error) {
      console.error("❌ Failed to initialize Key Vault client:", error.message);
    }
  }
  return secretClient;
}

/**
 * Get a secret from Azure Key Vault or fallback to environment variable
 * 
 * @param {string} secretName - Name of the secret in Key Vault (use hyphens)
 * @param {string} envVarName - Name of the environment variable (use underscores)
 * @returns {Promise<string>} - The secret value
 */
export async function getSecret(secretName, envVarName) {
  // Check cache first
  const cacheKey = secretName || envVarName;
  const cached = secretCache.get(cacheKey);
  
  if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
    return cached.value;
  }

  // If running on Azure Web App OR if using Key Vault locally, try Key Vault first
  if (useKeyVault) {
    try {
      const client = getSecretClient();
      if (client) {
        const secret = await client.getSecret(secretName);
        const value = secret.value;
        
        // Cache the secret
        secretCache.set(cacheKey, {
          value,
          timestamp: Date.now()
        });
        
        console.log(`✅ Retrieved secret '${secretName}' from Key Vault`);
        return value;
      }
    } catch (error) {
      console.warn(`⚠️  Failed to retrieve '${secretName}' from Key Vault:`, error.message);
      console.warn("Falling back to environment variable...");
    }
  }

  // Fallback to environment variable (for local development or if Key Vault fails)
  const value = process.env[envVarName];
  
  if (!value) {
    throw new Error(
      `Secret '${secretName}' not found in Key Vault and environment variable '${envVarName}' is not set`
    );
  }

  // Cache the environment variable too
  secretCache.set(cacheKey, {
    value,
    timestamp: Date.now()
  });

  console.log(`📝 Using environment variable '${envVarName}' (local development)`);
  return value;
}

/**
 * Get all Azure configuration secrets
 * This is the main function to use in your application
 */
export async function getAzureConfig() {
  try {
    const [tenantId, clientId, clientSecret, userEmail] = await Promise.all([
      getSecret("AZURE-TENANT-ID", "AZURE-TENANT-ID"),
      getSecret("AZURE-CLIENT-ID", "AZURE-CLIENT-ID"),
      getSecret("AZURE-CLIENT-SECRET", "AZURE-CLIENT-SECRET"),
      getSecret("AZURE-USER-EMAIL", "AZURE-USER-EMAIL"),
    ]);

    return {
      tenantId,
      clientId,
      clientSecret,
      userEmail,
    };
  } catch (error) {
    console.error("❌ Failed to retrieve Azure configuration:", error.message);
    throw error;
  }
}

/**
 * Clear the secret cache (useful for testing or force refresh)
 */
export function clearSecretCache() {
  secretCache.clear();
  console.log("🧹 Secret cache cleared");
}

/**
 * Check if running on Azure with Managed Identity or using Key Vault locally
 */
export function isUsingKeyVault() {
  return useKeyVault && secretClient !== null;
}
