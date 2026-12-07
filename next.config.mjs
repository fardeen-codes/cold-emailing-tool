/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['pdf-parse', 'sql.js', 'nodemailer'],
    outputFileTracingIncludes: {
      '/**/*': ['./node_modules/sql.js/dist/sql-wasm.wasm', './public/sql-wasm.wasm'],
    },
  },
};

export default nextConfig;
