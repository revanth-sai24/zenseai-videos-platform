import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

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

    // Simple performance metrics collector
    collectMetrics: () => {
        if (typeof window === 'undefined') return;

        // Basic performance timing
        const timing = performance.timing;
        const navigation = performance.navigation;

        const metrics = {
            // Page load metrics
            pageLoadTime: timing.loadEventEnd - timing.navigationStart,
            domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
            domReady: timing.domComplete - timing.navigationStart,

            // Network metrics
            dnsLookup: timing.domainLookupEnd - timing.domainLookupStart,
            tcpConnect: timing.connectEnd - timing.connectStart,
            serverResponse: timing.responseEnd - timing.requestStart,

            // Navigation type
            navigationType: navigation.type,
            redirectCount: navigation.redirectCount,
        };

        if (process.env.NODE_ENV === 'development') {
            console.group('Performance Metrics');
            Object.entries(metrics).forEach(([key, value]) => {
                console.log(`${key}: ${value}ms`);
            });
            console.groupEnd();
        }

        return metrics;
    },

    // Monitor Core Web Vitals (simplified version)
    monitorWebVitals: () => {
        if (typeof window === 'undefined') return;

        // Largest Contentful Paint (LCP)
        const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];

            if (process.env.NODE_ENV === 'development') {
                console.log('LCP:', lastEntry.startTime);
            }
        });

        try {
            observer.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch (e) {
            // Observer not supported
        }

        // First Input Delay (FID) - simplified
        let firstInputDelay = 0;
        const handleFirstInput = (event) => {
            firstInputDelay = event.processingStart - event.startTime;

            if (process.env.NODE_ENV === 'development') {
                console.log('FID:', firstInputDelay);
            }

            // Remove listener after first input
            ['mousedown', 'keydown', 'touchstart', 'pointerdown'].forEach(type => {
                document.removeEventListener(type, handleFirstInput, true);
            });
        };

        // Listen for first input
        ['mousedown', 'keydown', 'touchstart', 'pointerdown'].forEach(type => {
            document.addEventListener(type, handleFirstInput, { once: true, passive: true, capture: true });
        });
    },
};

// Initialize performance monitoring
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    // Auto-collect metrics after page load
    window.addEventListener('load', () => {
        setTimeout(() => {
            performanceMonitor.collectMetrics();
            performanceMonitor.monitorWebVitals();
        }, 100);
    });
}

