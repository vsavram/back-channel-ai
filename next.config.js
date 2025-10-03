/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: '*.cloudinary.com',
        },
        {
          protocol: 'https',
          hostname: '*.googleapis.com',
        },
        {
          protocol: 'https',
          hostname: '*.s3.amazonaws.com',
        },
      ],
    },
}