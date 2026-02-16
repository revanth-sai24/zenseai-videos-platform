
// Helper functions for cookie management
export const setCookie = (name, value, days = 1) => {
  if (typeof window !== 'undefined') {
    if (value === undefined || value === null) {
      console.warn(`Attempted to set cookie ${name} with undefined/null value. Skipping.`);
      return;
    }
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    const secure = window.location.protocol === 'https:' ? 'Secure;' : '';
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax;${secure}`;
    console.log(`Cookie set: ${name}=${value}`);
  }
};

export const getCookie = (name) => {
  if (typeof window !== 'undefined') {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      const cookieValue = decodeURIComponent(parts.pop().split(';').shift());
      console.log(`Cookie retrieved: ${name}=${cookieValue}`);
      return cookieValue;
    }
  }
  console.log(`Cookie not found: ${name}`);
  return null;
};

export const removeCookie = (name) => {
  if (typeof window !== 'undefined') {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Lax`;
    console.log(`Cookie removed: ${name}`);
  }
};
