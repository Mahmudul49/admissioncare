/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the workspace root (silences the multi-lockfile warning from the
  // sibling source project) and scope file tracing to this app.
  turbopack: { root: import.meta.dirname },
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
