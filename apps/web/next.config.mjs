/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Workspace packages ship raw TypeScript; let Next compile them.
  transpilePackages: ['@habitseed/core', '@habitseed/design', '@habitseed/supabase'],
};

export default nextConfig;
