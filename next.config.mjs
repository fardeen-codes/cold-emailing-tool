/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['pdf-parse', 'sql.js', 'nodemailer'],
  },
};

export default nextConfig;
