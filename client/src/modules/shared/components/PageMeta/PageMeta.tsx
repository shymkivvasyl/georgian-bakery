import { SITE_NAME, SITE_URL } from '@/utils/constants';
import { useEffect } from 'react';

type Props = {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
};

// Page title, description and canonical link for Google
export const PageMeta = ({ title, description, path, noindex = false }: Props) => {
  // Add brand to the end, but not twice (home title already has it)
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;

  // Canonical must be a full address, not just "/menu"
  const canonicalUrl = `${SITE_URL}${path}`;

  // Update title and description from index.html instead of adding second tags.
  useEffect(() => {
    document.title = fullTitle;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.setAttribute('content', description);
  }, [description, fullTitle]);

  return (
    <>
      {path && <link rel="canonical" href={canonicalUrl} />}

      {/* Ask Google not to show this page in search */}
      {noindex && <meta name="robots" content="noindex" />}
    </>
  );
};
