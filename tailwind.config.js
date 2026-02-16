/** @type {import('tailwindcss').Config} */
module.exports = {
    // Remove darkMode or set to false if you want only light theme
    // darkMode: false,
    content: [
        './pages/**/*.{js,jsx,ts,tsx,mdx}',
        './components/**/*.{js,jsx,ts,tsx,mdx}',
        './app/**/*.{js,jsx,ts,tsx,mdx}',
        './src/**/*.{js,jsx,ts,tsx,mdx}',
    ],
    prefix: "",
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        screens: {
            'xs': '475px',
            'sm': '640px',
            'md': '768px',
            'lg': '1024px',
            'xl': '1280px',
            '2xl': '1536px',
        },
        extend: {
            colors: {
                border: "#e5e7eb",
                input: "#e5e7eb",
                ring: "#cbd5e1",
                background: "#f9fafb",
                foreground: "#18181b",
                primary: {
                    DEFAULT: "#1e3a8a",
                    foreground: "#ffffff",
                },
                secondary: {
                    DEFAULT: "#f3f4f6",
                    foreground: "#18181b",
                },
                destructive: {
                    DEFAULT: "#ef4444",
                    foreground: "#ffffff",
                },
                muted: {
                    DEFAULT: "#f3f4f6",
                    foreground: "#6b7280",
                },
                accent: {
                    DEFAULT: "#f3f4f6",
                    foreground: "#18181b",
                },
                popover: {
                    DEFAULT: "#ffffff",
                    foreground: "#18181b",
                },
                card: {
                    DEFAULT: "#ffffff",
                    foreground: "#18181b",
                },
            },
            borderRadius: {
                lg: "0.5rem",
                md: "0.375rem",
                sm: "0.25rem",
            },
            keyframes: {
                "accordion-down": {
                    from: { height: "0" },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: "0" },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
}
