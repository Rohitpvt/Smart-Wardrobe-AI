/** @type {import('next').NextConfig} */

const apiUrlString = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
let apiHost = 'localhost';
let apiProtocol = 'http';
let apiPort = '8000';

try {
  const url = new URL(apiUrlString);
  apiHost = url.hostname;
  apiProtocol = url.protocol.replace(':', '');
  apiPort = url.port || ''; // Next.js expects empty string for default ports (80/443)
} catch (e) {
  console.warn('Invalid NEXT_PUBLIC_API_URL. Falling back to localhost for images.');
}

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: apiProtocol,
        hostname: apiHost,
        port: apiPort,
        pathname: '/api/uploads/**',
      },
      // Ensure strict localhost bindings also work for local dev
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
        pathname: '/api/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/api/uploads/**',
      }
    ],
  },
  async redirects() {
    return [
      {
        source: '/chat',
        destination: '/stylist',
        permanent: true,
      },
      {
        source: '/analytics',
        destination: '/dashboard',
        permanent: true,
      },
      {
        source: '/profile',
        destination: '/settings',
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return {
      fallback: [
        {
          source: '/api/:path*',
          destination: `${apiProtocol}://${apiHost}:${apiPort}/api/:path*`
        }
      ]
    }
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
          ...(process.env.NODE_ENV === 'production'
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=31536000; includeSubDomains; preload',
                },
              ]
            : []),
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.clerk.com https://*.clerk.accounts.dev; connect-src 'self' https://*.clerk.com https://*.clerk.accounts.dev https://clerk-telemetry.com http://localhost:8000 https://nominatim.openstreetmap.org; img-src 'self' data: blob: https://*.clerk.com https://*.clerk.accounts.dev https://cdn.jsdelivr.net http://localhost:8000; style-src 'self' 'unsafe-inline'; font-src 'self' data:; worker-src 'self' blob:;",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
