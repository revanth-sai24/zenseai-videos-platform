
const allowedDomains = ['databricks.com', 'zensar.com'];
/**
 * Generates a secure random password
 * @param {number} length - Password length (default: 8)
 * @returns {string} Generated password
 */
export const generateSecurePassword = (length = 8) => {
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let password = "";

    // Ensure at least one character from each type
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*";

    // Add one of each type
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += symbols[Math.floor(Math.random() * symbols.length)];

    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
        password += charset[Math.floor(Math.random() * charset.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
};

/**
 * Enhanced email validation with corporate domain support
 * @param {string} email - Email to validate
 * @returns {object} Validation result with domain info
 */
export const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { isValid: false, error: 'Please enter a valid email address' };
    }

    // Hardcoded allowed domains - only @databricks.com and @zensar.com
    // const allowedDomains = ['databricks.com', 'zensar.com'];
    const emailDomain = email.split('@')[1].toLowerCase();

    if (!allowedDomains.includes(emailDomain)) {
        return {
            isValid: false,
            error: `Access restricted to corporate email addresses only: @databricks.com and @zensar.com`
        };
    }

    console.log(`✅ Corporate domain validated: ${emailDomain}`);
    return {
        isValid: true,
        domain: emailDomain,
        isCorporate: true
    };
};

/**
 * Check if user is authenticated by validating localStorage
 * @returns {object} Authentication status and user info
 */
export const checkAuthStatus = () => {
    if (typeof window === 'undefined') {
        return { isAuthenticated: false, userEmail: null, error: 'Server-side rendering' };
    }

    const userEmail = localStorage.getItem('userEmail');

    if (!userEmail || userEmail.trim() === '') {
        return { isAuthenticated: false, userEmail: null, error: 'No user email found' };
    }

    // Validate email domain
    const emailDomain = userEmail.split('@')[1]?.toLowerCase();
    // const allowedDomains = ['databricks.com', 'zensar.com'];

    if (!allowedDomains.includes(emailDomain)) {
        // Invalid domain, clear localStorage
        localStorage.removeItem('userEmail');
        return { isAuthenticated: false, userEmail: null, error: 'Invalid email domain' };
    }

    return { isAuthenticated: true, userEmail, error: null };
};

/**
 * Sends generated password to user's email using Next.js API Route
 * @param {string} email - User's email address
 * @param {string} password - Generated password
 * @returns {Promise<boolean>} Success status
 */
/**
 * Sends request to generate and send password to user's email using Next.js API Route
 * @param {string} email - User's email address
 * @returns {Promise<boolean>} Success status
 */
export const sendPasswordToEmail = async (email) => {
    try {
        console.log(`🚀 Starting password generation request for ${email}`);
        console.log(`📍 Making API call to: /api/send-password`);

        // Call our internal Next.js API route (sender credentials are hardcoded in API)
        const response = await fetch('/api/send-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email
            })
        });

        console.log(`📥 API Response status: ${response.status}`);
        const result = await response.json();
        console.log(`📦 API Response data:`, result);

        if (response.ok && result.success) {
            console.log('✅ Password generated and email sent successfully:', result);
            return true;
        } else {
            console.error('❌ Password generation API call failed:', result);

            // Show user-friendly error message
            const errorMessage = result.error || 'Failed to generate and send password';
            console.error('Error details:', errorMessage);

            alert(`Email sending failed:\n\n${errorMessage}\n\n📋 Check console for details`);
            return false;
        }
    } catch (error) {
        console.error('❌ Network error calling password generation API:', error);
        alert(`Network Error:\n\n${error.message}\n\nPlease check your connection and server status.`);
        return false;
    }
};/**
 * Verifies the entered password against the generated one
 * @param {string} email - User's email address
 * @param {string} password - Password entered by user
 * @returns {Promise<boolean>} Verification success status
 */
export const verifyPassword = async (email, password) => {
    try {
        console.log(`Verifying password for ${email}`);

        const response = await fetch('/api/verify-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const result = await response.json();

        if (response.ok && result.success) {
            console.log('✅ Password verified successfully:', result);
            return { success: true, message: result.message };
        } else {
            console.error('❌ Password verification failed:', result);
            return { success: false, error: result.error };
        }
    } catch (error) {
        console.error('❌ Password verification network error:', error);
        return { success: false, error: 'Network error. Please try again.' };
    }
};

/**
 * Stores the generated password temporarily for validation
 * @param {string} email - User's email
 * @param {string} password - Generated password
 */
export const storeTemporaryCredentials = (email, password) => {
    // Store temporarily in sessionStorage (clears when browser tab closes)
    const credentials = {
        email,
        password,
        timestamp: Date.now(),
        expiryTime: Date.now() + (10 * 60 * 1000) // 10 minutes expiry
    };

    sessionStorage.setItem('tempAuthCredentials', JSON.stringify(credentials));
};

/**
 * Retrieves and validates temporary credentials
 * @param {string} email - User's email
 * @param {string} password - Password entered by user
 * @returns {object} Validation result with enhanced security checks
 */
export const validateTemporaryCredentials = (email, password) => {
    try {
        // Input validation
        if (!email || !password) {
            return { isValid: false, error: 'Email and password are required.' };
        }

        if (!validateEmail(email)) {
            return { isValid: false, error: 'Invalid email format.' };
        }

        const stored = sessionStorage.getItem('tempAuthCredentials');
        if (!stored) {
            return { isValid: false, error: 'No password generated. Please generate a new password.' };
        }

        const credentials = JSON.parse(stored);

        // Validate credential structure
        if (!credentials.email || !credentials.password || !credentials.expiryTime) {
            sessionStorage.removeItem('tempAuthCredentials');
            return { isValid: false, error: 'Invalid credential data. Please generate a new password.' };
        }

        // Check if expired
        if (Date.now() > credentials.expiryTime) {
            sessionStorage.removeItem('tempAuthCredentials');
            const timeExpired = Math.round((Date.now() - credentials.expiryTime) / 1000 / 60);
            return { isValid: false, error: `Password expired ${timeExpired} minute(s) ago. Please generate a new password.` };
        }

        // Validate email match (case insensitive)
        if (credentials.email.toLowerCase() !== email.toLowerCase()) {
            return { isValid: false, error: 'Email does not match the one used to generate password.' };
        }

        // Validate password match (exact match for security)
        if (credentials.password !== password) {
            return { isValid: false, error: 'Incorrect password. Please check your email or generate a new password.' };
        }

        // Additional security: Check if password was generated recently (prevent replay attacks)
        const passwordAge = Date.now() - credentials.timestamp;
        if (passwordAge < 5000) { // Must wait at least 5 seconds
            return { isValid: false, error: 'Please wait a moment before using the password.' };
        }

        // Clear temporary credentials after successful validation
        sessionStorage.removeItem('tempAuthCredentials');

        console.log('Password validation successful for:', email);
        return { isValid: true, error: null };
    } catch (error) {
        console.error('Error validating temporary credentials:', error);
        sessionStorage.removeItem('tempAuthCredentials'); // Clear potentially corrupted data
        return { isValid: false, error: 'Validation error. Please generate a new password.' };
    }
};

/**
 * Clears temporary credentials
 */
export const clearTemporaryCredentials = () => {
    sessionStorage.removeItem('tempAuthCredentials');
};

/**
 * Checks if there are existing temporary credentials
 * @returns {object} Status of existing credentials
 */
export const checkExistingCredentials = () => {
    try {
        const stored = sessionStorage.getItem('tempAuthCredentials');
        if (!stored) {
            return { exists: false, email: null, timeRemaining: 0 };
        }

        const credentials = JSON.parse(stored);
        const timeRemaining = Math.max(0, credentials.expiryTime - Date.now());

        if (timeRemaining <= 0) {
            sessionStorage.removeItem('tempAuthCredentials');
            return { exists: false, email: null, timeRemaining: 0 };
        }

        return {
            exists: true,
            email: credentials.email,
            timeRemaining: Math.round(timeRemaining / 1000 / 60) // in minutes
        };
    } catch (error) {
        console.error('Error checking existing credentials:', error);
        sessionStorage.removeItem('tempAuthCredentials');
        return { exists: false, email: null, timeRemaining: 0 };
    }
};

/**
 * Validates email domain (optional additional security)
 * @param {string} email - Email to validate
 * @returns {boolean} True if domain is allowed
 */
export const validateEmailDomain = (email) => {
    // Add your allowed domains here if you want to restrict access
    // const allowedDomains = [
    //     // 'yourcompany.com',
    //     // 'zensar.com'
    // ];

    // If no restrictions, allow all valid emails
    if (allowedDomains.length === 0) return true;

    const domain = email.split('@')[1]?.toLowerCase();
    return allowedDomains.includes(domain);
};

/**
 * Gets time remaining for current password
 * @returns {number} Minutes remaining, or 0 if expired/none
 */
export const getPasswordTimeRemaining = () => {
    try {
        const stored = sessionStorage.getItem('tempAuthCredentials');
        if (!stored) return 0;

        const credentials = JSON.parse(stored);
        const timeRemaining = Math.max(0, credentials.expiryTime - Date.now());

        return Math.round(timeRemaining / 1000 / 60); // in minutes
    } catch (error) {
        return 0;
    }
};

/**
 * Checks if EmailJS is properly configured
 * @returns {object} Configuration status and details
 */
export const checkEmailJSConfiguration = () => {
    const config = {
        serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
        templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
        publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY
    };

    const isConfigured = config.serviceId &&
        config.templateId &&
        config.publicKey &&
        config.serviceId !== 'your_service_id' &&
        config.templateId !== 'your_template_id' &&
        config.publicKey !== 'your_public_key' &&
        config.serviceId.length > 5 &&
        config.templateId.length > 5 &&
        config.publicKey.length > 5;

    return {
        isConfigured,
        hasServiceId: !!config.serviceId && config.serviceId !== 'your_service_id',
        hasTemplateId: !!config.templateId && config.templateId !== 'your_template_id',
        hasPublicKey: !!config.publicKey && config.publicKey !== 'your_public_key',
        config: isConfigured ? config : null
    };
};

/**
 * Logs out user by clearing stored password data
 * @param {string} email - User email to logout
 * @returns {Promise<object>} Logout result
 */
export const logoutUser = async (email) => {
    try {
        const response = await fetch('/api/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Logout failed');
        }

        return {
            success: true,
            message: data.message,
            email: data.email
        };

    } catch (error) {
        console.error('Logout error:', error);
        return {
            success: false,
            error: error.message || 'Failed to logout. Please try again.'
        };
    }
};