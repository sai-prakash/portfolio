/** @type {import('next').NextConfig} */
const nextConfig = {
  // The styles travel inside the page, so the first words don't wait for a second trip
  experimental: { inlineCss: true },
  // Content is read from /content at build time; Keystatic edits those files.
  outputFileTracingIncludes: { '/**': ['./content/**/*'] },
  // Three short pages became one. Old links keep working.
  async redirects() {
    return ['agent-readable-design-system', 'design-system-code-agent', 'designer-model-access'].map((slug) => ({
      source: `/work/${slug}`, destination: '/work/design-systems-for-agents', permanent: true,
    })).concat({ source: '/work/promptforge', destination: '/work/golden-datasets', permanent: true });
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};
export default nextConfig;
