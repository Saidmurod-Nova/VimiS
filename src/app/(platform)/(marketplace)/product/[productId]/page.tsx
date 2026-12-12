import { notFound } from 'next/navigation';
import ProductDetail from '@/screens/buyer/ProductDetail';
import StructuredData from '@/components/seo/StructuredData';
import {
  canonicalUrl,
  cleanSeoText,
  createBreadcrumbSchema,
  createPageMetadata,
  createWebPageSchema,
  isIndexableDescription,
} from '@/lib/seo/seo';
import { getPublicProductSeoData } from '@/lib/seo/seo-data';

async function getProduct(params) {
  const { productId } = await params;
  return { productId, product: await getPublicProductSeoData(productId) };
}

export async function generateMetadata({ params }) {
  const { productId, product } = await getProduct(params);
  const title = product?.name || 'Mahsulot';
  const description =
    cleanSeoText(product?.description) ||
    `${title} — VireonSpes marketplace mahsuloti.`;

  return createPageMetadata({
    title,
    description,
    path: `/product/${encodeURIComponent(productId)}`,
    noIndex: !product || !isIndexableDescription(product.description),
    image: product?.image_url || undefined,
  });
}

export default async function ProductPage({ params }) {
  const { productId, product } = await getProduct(params);
  if (!product) notFound();

  const path = `/product/${encodeURIComponent(product.id)}`;
  const url = canonicalUrl(path);
  const description = cleanSeoText(product.description) ||
    `${product.name} — VireonSpes marketplace mahsuloti.`;

  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            createWebPageSchema({ path, name: product.name, description }),
            {
              '@type': 'Product',
              '@id': `${url}#product`,
              name: product.name,
              url,
              ...(product.description ? { description: cleanSeoText(product.description, 1000) } : {}),
              ...(product.image_url ? { image: [product.image_url] } : {}),
              ...(product.category_name ? { category: product.category_name } : {}),
              seller: {
                '@type': 'Store',
                name: product.business.name,
                url: canonicalUrl(`/store/${encodeURIComponent(product.business.store_id)}`),
              },
            },
            createBreadcrumbSchema([
              { name: 'Bosh sahifa', path: '/' },
              { name: product.business.name, path: `/store/${encodeURIComponent(product.business.store_id)}` },
              { name: product.name, path },
            ]),
          ],
        }}
      />
      <ProductDetail
        key={productId}
        initialProduct={product}
        initialBusiness={product.business}
      />
    </>
  );
}
