export const SITE_URL = 'https://vimis-delta.vercel.app';
export const SITE_NAME = 'VireonSpes';
export const ALTERNATE_SITE_NAME = 'VimiS';
export const DEFAULT_DESCRIPTION =
  'VireonSpes — mahsulot va xizmatlarni kashf etish, biznesni rivojlantirish va boshqarish uchun marketplace va biznes platformasi.';
export const DEFAULT_SOCIAL_IMAGE = '/vimi-icon-512.png';

export function canonicalUrl(path = '/') {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return new URL(normalizedPath, SITE_URL).toString();
}

export function cleanSeoText(value, maxLength = 160) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}
  
export function isIndexableDescription(value) {
  return cleanSeoText(value, 10000).length >= 40;
}

export function createPageMetadata({
  title,
  description,
  path,
  noIndex = false,
  image = DEFAULT_SOCIAL_IMAGE,
  openGraphType = 'website',
}) {
  const url = canonicalUrl(path);
  const imageUrl = image.startsWith('http') ? image : canonicalUrl(image);
  const metadata = {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'uz_UZ',
      type: openGraphType,
      images: [{ url: imageUrl, alt: SITE_NAME }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };

  if (noIndex) {
    metadata.robots = {
      index: false,
      follow: true,
      googleBot: {
        index: false,
        follow: true,
        'max-image-preview': 'large',
      },
    };
  }

  return metadata;
}

export function createWebPageSchema({ path, name, description }) {
  const url = canonicalUrl(path);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: 'uz',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
  };
}

export function createBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: canonicalUrl(path),
    })),
  };
}

export function createSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: ALTERNATE_SITE_NAME,
        url: `${SITE_URL}/`,
        description: DEFAULT_DESCRIPTION,
        knowsAbout: ['Marketplace', 'Business Platform'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: ALTERNATE_SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        inLanguage: 'uz',
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}
