import type { NextConfig } from 'next';
import path from 'node:path';

export default {
  turbopack: { root: path.resolve(import.meta.dirname, '..') },
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
} satisfies NextConfig;
