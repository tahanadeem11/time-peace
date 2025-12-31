import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { settingsService } from '@/services/settings';

interface SEOProps {
  title?: string;
  description?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: string;
  favicon?: string;
}

export const SEO = ({
  title,
  description,
  ogImage,
  ogType = 'website',
  twitterCard,
  favicon,
}: SEOProps) => {
  // Fetch default site settings for fallback
  const { data: siteSettings } = useQuery({
    queryKey: ['siteSettings'],
    queryFn: () => settingsService.getSiteSettings(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const finalTitle = title || siteSettings?.default_meta_title || 'Timepeace Platform';
  const finalDescription =
    description || siteSettings?.default_meta_description || 'Discover luxury and fashion watches from premium brands.';
  const finalOgImage = ogImage || siteSettings?.default_og_image || '';
  const finalTwitterCard = twitterCard || siteSettings?.twitter_card_type || 'summary_large_image';
  // Only use favicon if it's provided and not the default deleted file
  const faviconUrl = favicon || siteSettings?.favicon_url;
  const finalFavicon = faviconUrl && faviconUrl !== '/favicon.ico' ? faviconUrl : null;

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      {/* Favicon links - multiple formats for better browser compatibility */}
      {finalFavicon && (
        <>
          <link rel="icon" type="image/png" href={finalFavicon} />
          <link rel="icon" type="image/x-icon" href={finalFavicon} />
          <link rel="shortcut icon" href={finalFavicon} />
          <link rel="apple-touch-icon" href={finalFavicon} />
        </>
      )}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      {finalOgImage && <meta property="og:image" content={finalOgImage} />}

      {/* Twitter */}
      <meta name="twitter:card" content={finalTwitterCard} />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      {finalOgImage && <meta name="twitter:image" content={finalOgImage} />}
    </Helmet>
  );
};

