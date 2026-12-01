const nextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/refinance.html", destination: "/", permanent: true },
    ];
  },
};
export default nextConfig;
