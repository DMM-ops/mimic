/** @type {import('next').NextConfig} */
const config = {
  // De motor is TypeScript-bron in de workspace; Next vertaalt die mee.
  transpilePackages: ['@mimic/motor'],
  reactStrictMode: true,
};
export default config;
