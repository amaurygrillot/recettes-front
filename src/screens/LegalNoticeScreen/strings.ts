import { strings as appStrings } from '../../app/strings'

const { legal } = appStrings
const { host } = legal

// What the LCEN (article 6) asks a site to say. Where each line comes from: docs/legal-pages.md.
export const strings = {
  title: 'Mentions légales',
  updated: 'Mise à jour : 21 décembre 2026',
  intro: `Il en reste un peu (${legal.siteAddress}) est un site personnel, sans but commercial : un carnet de recettes partagé entre proches.`,
  sections: [
    {
      heading: 'Qui édite le site',
      items: [
        `Éditeur et directeur de la publication : ${legal.editorName}, particulier`,
        `Adresse : ${legal.editorAddress}`,
        `Contact : ${legal.contactEmail}`,
      ],
    },
    {
      heading: 'Qui l’héberge',
      items: [
        `Hébergeur : ${host.name}`,
        `Adresse : ${host.address}`,
        `Téléphone : ${host.phone}`,
        `Site : ${host.website}`,
        `Le serveur est à ${host.serverPlace}.`,
      ],
    },
    {
      heading: 'Les recettes',
      paragraphs: [
        'Chaque recette est écrite par le membre qui la publie, qui en reste l’auteur. Une recette ou une photo te pose problème ? Écris à l’adresse de contact ci-dessus : elle sera regardée vite, et retirée s’il le faut.',
      ],
    },
    {
      heading: 'Tes données',
      paragraphs: [
        'Ce que le site garde de toi, et ce que tu peux en faire, est sur la page Confidentialité.',
      ],
    },
  ],
  toPrivacy: 'Lire la page Confidentialité',
} as const
