export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/cart', '/checkout', '/order'] },
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100'}/sitemap.xml`,
  };
}
