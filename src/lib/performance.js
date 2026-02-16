// Performance monitoring utilities
export const performanceMonitor = {
    // Measure component render time
    measureRender: (componentName, fn) => {
        const start = performance.now();
        const result = fn();
        const end = performance.now();

        if (process.env.NODE_ENV === 'development') {
            console.log(`${componentName} render time: ${end - start}ms`);
        }

        return result;
    },

    // Debounce function for performance optimization
    debounce: (func, wait, immediate) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    },

    // Throttle function for scroll events
    throttle: (func, limit) => {
        let inThrottle;
        return function (...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Intersection Observer hook for lazy loading
    createIntersectionObserver: (callback, options = {}) => {
        const defaultOptions = {
            root: null,
            rootMargin: '50px',
            threshold: 0.1,
            ...options,
        };

        return new IntersectionObserver(callback, defaultOptions);
    },
};

// Performance metrics collector
export const metricsCollector = {
    collectWebVitals: () => {
        if (typeof window !== 'undefined') {
            import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
                getCLS(console.log);
                getFID(console.log);
                getFCP(console.log);
                getLCP(console.log);
                getTTFB(console.log);
            });
        }
    },
};
