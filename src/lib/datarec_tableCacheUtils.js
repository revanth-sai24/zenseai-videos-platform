/**
 * Utility functions for managing table list cache
 * This helps improve performance by caching table lists and only refetching when needed
 */

const CACHE_KEY = 'data_correction_tables_cache';
const CACHE_TIMESTAMP_KEY = 'data_correction_tables_cache_timestamp';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Clear the tables cache
 * Call this when:
 * - A new table is uploaded
 * - A table is deleted
 * - User manually refreshes
 * - Connection settings change
 */
export const clearTablesCache = () => {
  try {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(CACHE_TIMESTAMP_KEY);
    console.log('🗑️ Tables cache cleared');
    return true;
  } catch (error) {
    console.warn('Failed to clear tables cache:', error);
    return false;
  }
};

/**
 * Get cached tables if available and fresh
 * @returns {Object|null} Cached data or null if cache is stale/missing
 */
export const getCachedTables = () => {
  try {
    const cachedData = localStorage.getItem(CACHE_KEY);
    const cachedTimestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
    
    if (!cachedData || !cachedTimestamp) {
      return null;
    }
    
    const cacheAge = Date.now() - parseInt(cachedTimestamp);
    
    if (cacheAge >= CACHE_DURATION) {
      console.log('⏰ Tables cache expired (age:', Math.round(cacheAge / 1000), 'seconds)');
      return null;
    }
    
    console.log('✨ Using cached tables (age:', Math.round(cacheAge / 1000), 'seconds)');
    return JSON.parse(cachedData);
  } catch (error) {
    console.warn('Failed to read tables cache:', error);
    return null;
  }
};

/**
 * Save tables to cache
 * @param {Array} tables - Array of table objects
 * @param {Array} connectionErrors - Array of connection error objects
 */
export const setCachedTables = (tables, connectionErrors = []) => {
  try {
    const cacheData = {
      tables,
      connectionErrors,
      timestamp: Date.now()
    };
    
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
    localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
    console.log('💾 Tables cached successfully (' + tables.length + ' tables)');
    return true;
  } catch (error) {
    console.warn('Failed to cache tables:', error);
    return false;
  }
};

/**
 * Check if cache is fresh
 * @returns {boolean}
 */
export const isCacheFresh = () => {
  try {
    const cachedTimestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
    if (!cachedTimestamp) return false;
    
    const cacheAge = Date.now() - parseInt(cachedTimestamp);
    return cacheAge < CACHE_DURATION;
  } catch (error) {
    return false;
  }
};
