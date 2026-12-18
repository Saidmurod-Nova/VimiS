export default {
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      { source: '/forgot', destination: '/forgot-password' },
      { source: '/resetpassword', destination: '/reset-password' },
      { source: '/confirm', destination: '/auth/confirm' },
      { source: '/marketplace', destination: '/' },
      { source: '/seller/businesses/new', destination: '/business/new' },
      { source: '/seller/businesses/:id/statistics', destination: '/business/:id/analytics' },
      { source: '/seller/businesses/:id/profile/telegram', destination: '/business/:id/telegram' },
      { source: '/seller/businesses/:id/profile', destination: '/business/:id/settings' },
      { source: '/seller/businesses/:id/:path*', destination: '/business/:id/:path*' },
      { source: '/seller/:path*', destination: '/business' },
    ].map((route) => ({ ...route, permanent: false }));
  },
};
