import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { ConfidentialClientApplication } from "@azure/msal-node";
import { getAzureConfig } from "@/lib/azureKeyVault";

// Azure configuration will be loaded from Key Vault (production) or .env (local)
let azureConfig = null;
let msalClient = null;

// Initialize Azure config and MSAL client
async function initializeAzureConfig() {
  if (!azureConfig) {
    try {
      azureConfig = await getAzureConfig();
      console.log("✅ Azure configuration loaded successfully");
    } catch (error) {
      console.error("❌ Failed to load Azure configuration:", error.message);
      throw new Error('Failed to load Azure configuration from Key Vault or environment variables');
    }
  }
  return azureConfig;
}

function getMsalClient(tenantId, clientId, clientSecret) {
  if (!msalClient) {
    msalClient = new ConfidentialClientApplication({
      auth: {
        clientId,
        clientSecret,
        authority: `https://login.microsoftonline.com/${tenantId}`,
      },
    });
  }
  return msalClient;
}

async function getAccessToken(scope = 'https://outlook.office.com/.default') {
  try {
    // Ensure config is loaded
    const config = await initializeAzureConfig();
    const client = getMsalClient(config.tenantId, config.clientId, config.clientSecret);
    
    const token = await client.acquireTokenByClientCredential({
      scopes: [scope],
    });

    console.log(`✅ Access token obtained via MSAL successfully (${scope})`);
    console.log('⏰ Token expires at:', new Date(token.expiresOn));

    // Decode token to see permissions (for debugging)
    try {
      const tokenParts = token.accessToken.split('.');
      const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
      const permissions = payload.roles || payload.scp || 'No roles/scopes found';
      // console.log('🔑 Token permissions:', permissions);
      // console.log('👤 Token issued for:', payload.appid || payload.aud);

      // Alert if no permissions found
      if (permissions === 'No roles/scopes found') {
        console.log('🚨 CRITICAL: No permissions found in token! Azure AD app needs configuration.');
      }
    } catch (decodeError) {
      console.log('📝 Could not decode token for debugging');
    }

    return token.accessToken;
  } catch (error) {
    console.error('❌ MSAL token acquisition failed:', error);
    throw error;
  }
}

// Separate function for Graph API token
async function getGraphAccessToken() {
  return await getAccessToken('https://graph.microsoft.com/.default');
}

const createTransporter = async () => {
  const config = await initializeAzureConfig();
  const accessToken = await getAccessToken();

  return nodemailer.createTransport({
    host: "smtp.office365.com", // Use office365 instead of outlook.com
    port: 587,
    secure: false, // STARTTLS
    auth: {
      type: "OAuth2",
      user: config.userEmail,
      accessToken: accessToken,
    },
    requireTLS: true,
  });
};

// Alternative: Direct Microsoft Graph API email sending (skip /me endpoint)
const sendEmailViaGraph = async (recipientEmail, subject, htmlContent) => {
  const config = await initializeAzureConfig();
  const accessToken = await getGraphAccessToken(); // Use Graph-specific token

  // Use specific user endpoint directly (don't try /me with client credentials)
  const response = await fetch(`https://graph.microsoft.com/v1.0/users/${config.userEmail}/sendMail`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: {
        subject: subject,
        body: {
          contentType: "HTML",
          content: htmlContent
        },
        toRecipients: [{
          emailAddress: {
            address: recipientEmail
          }
        }]
      }
    })
  });

  if (!response.ok) {
    const error = await response.json();

    // Log the full error details for debugging
    console.error('📧 Graph API Error Details:', {
      status: response.status,
      statusText: response.statusText,
      error: error
    });

    // Now that permissions are granted, show actual error messages
    const actualError = error.error?.message || response.statusText;
    throw new Error(`Graph API error: ${actualError} (Status: ${response.status})`);
  }

  return response;
};

export async function POST(request) {
  try {
    // Initialize Azure config from Key Vault or environment variables
    const config = await initializeAzureConfig();
    
    const { email } = await request.json();

    // Validate input
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }


    // Microsoft OAuth2 credentials (now handled by MSAL)
    const senderEmail = config.userEmail; // Using the configured user address

    console.log("🔐 Attempting Microsoft OAuth2 authentication via MSAL...");
    console.log("📧 Sender email:", senderEmail);
    console.log("🏢 Tenant ID:", config.tenantId);
    console.log("🔑 Client ID:", config.clientId?.substring(0, 8) + "...");

    // Generate password in API
    const generatePassword = (length = 8) => {
      const charset =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
      let password = "";
      for (let i = 0; i < length; i++) {
        password += charset[Math.floor(Math.random() * charset.length)];
      }
      return password;
    };

    const password = generatePassword(8);
    console.log(`🔐 Generated password for ${email}: ${password}`);

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Dynamic recipient email validation - accept any valid email domain
    const recipientDomain = email.split("@")[1].toLowerCase();
    console.log(`✅ Recipient email domain detected: ${recipientDomain}`);

    // Store password temporarily (in production, use Redis or database)
    global.tempPasswords = global.tempPasswords || new Map();
    global.tempPasswords.set(email, {
      password: password,
      timestamp: Date.now(),
      expires: Date.now() + 10 * 60 * 1000, // 10 minutes
    });

    // Debug: Confirm password storage
    console.log('💾 Password stored for:', email);
    console.log('🔑 Stored password:', password);
    console.log('📊 Total stored passwords:', global.tempPasswords.size);
    console.log('🗄️ All stored emails:', Array.from(global.tempPasswords.keys()));

    // Create transporter for email sending with Microsoft OAuth2 via MSAL
    const transporter = await createTransporter();

    // Test connection
    try {
      await transporter.verify();
      console.log("✅ Microsoft SMTP connection verified");
    } catch (verifyError) {
      console.warn(
        "⚠️ SMTP verification failed, but continuing:",
        verifyError.message
      );
    }

    // Enhanced email content for recipient
    const isZensar = recipientDomain.includes("zensar");
    const isDatabricks = recipientDomain.includes("databricks");

    const mailOptions = {
      from: `"ZenseAI Support" <${senderEmail}>`, // FROM: Revanth <zenseaidata@gmail.com> (with display name)
      to: email, // TO: whatever email comes in payload (dynamic recipient)
      subject: `Your one time password - ZenseAI Data Platform`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h2 style="color: #1e40af; text-align: center; margin-bottom: 30px;">
              🔐 Your one time login password
            </h2>
           <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
              <h3 style="margin: 0; color: #1e40af;">Your one Time Password:</h3>
              <p style="font-size: 24px; font-weight: bold; color: #1e40af; letter-spacing: 2px; margin: 10px 0; font-family: 'Courier New', monospace;">
                ${password}
              </p>
            </div>
            
            <div style="background-color: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; color: #92400e; font-size: 14px;">
                ⏰ <strong>Security Notice:</strong> This password expires in <strong>5 minutes</strong> for enhanced security.
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <p style="color: #6b7280; margin: 10px 0;">Use this password to access:</p>
              <p style="font-weight: bold; color: #1e40af;"> ZenseAI.Data Platform</p>
            </div>
            
            <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; text-align: center;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                If you didn't request this password, please reach out to <a href="mailto:${config.userEmail}">${config.userEmail}</a>.
              </p>
            </div>
          </div>
        </div>
      `,
      text: `
Your Login Password - ZenseAI.Data Platform Zensar Technologies

"Zensar Technologies Access"
    

Your temporary password: ${password}

⏰ Security Notice: This password expires in 10 minutes for enhanced security.

Use this password to access the ZenseAI.Data Platform Zensar Technologies.

If you didn't request this password, please ignore this email.
      `,
    };

    // Send email from Microsoft to recipient
    console.log(
      `📧 Sending login email FROM: ${senderEmail} TO: ${email} (${recipientDomain})`
    );

    try {
      // Try Graph API first (more reliable for app permissions)
      await sendEmailViaGraph(
        email,
        mailOptions.subject,
        mailOptions.html
      );
      console.log(`✅ Password email sent successfully via Graph API from ${senderEmail} to ${email}`);
    } catch (graphError) {
      console.warn("⚠️ Graph API failed, trying SMTP:", graphError.message);

      // Fallback to SMTP
      try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Password email sent successfully via SMTP from ${senderEmail} to ${email}`);
      } catch (smtpError) {
        console.error("❌ Both Graph API and SMTP failed");
        throw graphError; // Throw the original Graph API error
      }
    }

    return NextResponse.json({
      success: true,
      message: `Password sent successfully to your ${recipientDomain} email from ZenseAI Support!`,
      sender: senderEmail,
      recipient: email,
      domain: recipientDomain,
    });
  } catch (error) {
    console.error("❌ Email sending failed:", error);

    // Return different errors based on the type
    if (error.code === "EAUTH" || error.message?.includes('OAuth error')) {
      return NextResponse.json(
        { error: "Microsoft authentication failed. Check your OAuth credentials." },
        { status: 500 }
      );
    }

    if (error.code === "ECONNECTION") {
      return NextResponse.json(
        {
          error:
            "Failed to connect to Microsoft servers. Check internet connection.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to send email. Please try again.",
        development: true,
        details: error.message,
      },
      { status: 500 }
    );
  }
}
