import type { Oeuvre, Reglages } from './content';

/** Person (l'artiste) + ImageGallery contenant les VisualArtwork qui ont un titre. */
export function galerieJsonLd(reglages: Reglages, oeuvres: Oeuvre[], pageUrl: string) {
  const personne = {
    '@type': 'Person',
    '@id': `${pageUrl}#artiste`,
    name: reglages.nom,
    jobTitle: 'Artiste plasticienne',
    url: pageUrl,
    ...(reglages.instagram ? { sameAs: [reglages.instagram.url] } : {}),
  };
  const oeuvresTitrees = oeuvres.filter((o) => o.titre);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personne,
      {
        '@type': 'ImageGallery',
        name: reglages.nom,
        description: reglages.description,
        url: pageUrl,
        author: { '@id': personne['@id'] },
        ...(oeuvresTitrees.length > 0
          ? {
              hasPart: oeuvresTitrees.map((o) => ({
                '@type': 'VisualArtwork',
                name: o.titre,
                artform: 'Collage',
                creator: { '@id': personne['@id'] },
                url: `${pageUrl}#oeuvre-${o.id}`,
                image: new URL(o.image.src, pageUrl).href,
                ...(o.technique ? { artMedium: o.technique } : {}),
                ...(o.date ? { dateCreated: o.date.toISOString().slice(0, 10) } : {}),
              })),
            }
          : {}),
      },
    ],
  };
}
