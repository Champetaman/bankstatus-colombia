import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@bankstatus/ui', '@bankstatus/types'],
};

export default nextConfig;
