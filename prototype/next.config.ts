import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  agentRules: false,
  trailingSlash: true,
  turbopack: { root: import.meta.dirname },
};

export default withPayload(nextConfig);
