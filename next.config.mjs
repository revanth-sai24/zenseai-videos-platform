/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    esmExternals: true,
  },
  turbopack: {},
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        path: false,
      };
    }

    config.resolve.alias = {
      ...config.resolve.alias,
    };

    // Handle potential module resolution issues
    config.externals = config.externals || [];
    if (!isServer) {
      config.externals.push({
        'fs/promises': 'empty',
        'path': 'empty',
      });
    }

    return config;
  },
};

export default nextConfig;