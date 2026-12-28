import { strings as appStrings } from '../../app/strings'

const { legal } = appStrings

// Every sentence here says what the code does; docs/legal-pages.md says where each one comes from.
// Change the code, change the page.
export const strings = {
  title: 'Confidentialité',
  updated: 'Mise à jour : 27 décembre 2026',
  intro:
    'Il en reste un peu est un carnet de recettes partagé entre proches. Pas de publicité, pas de pisteur, rien de revendu : voici tout ce que le site garde de toi, pourquoi, et pour combien de temps.',
  sections: [
    {
      heading: 'Qui s’en occupe',
      paragraphs: [
        'Le site est tenu par une personne seule, à titre privé, sur son temps libre. Il ne rapporte rien et ne cherche pas à rapporter. C’est cette personne qui décide de ce qui est gardé (le « responsable du traitement » du RGPD).',
      ],
    },
    {
      heading: 'Ton compte',
      paragraphs: [
        'Lire les recettes ne demande pas de compte. Pour en écrire, tu en crées un, et le site garde :',
      ],
      items: [
        'ton nom d’utilisateur, affiché à côté de tes recettes, donc visible de tout le monde ;',
        'ton adresse e-mail, qui sert seulement à t’envoyer un lien quand tu as oublié ton mot de passe, et à te prévenir quand ton mot de passe, ton adresse ou ton nom d’utilisateur change (l’ancienne adresse, pour un changement d’adresse) ;',
        'ton mot de passe, jamais en clair : le site n’en garde qu’une empreinte, que personne ne peut relire ;',
        'ton prénom et ton nom, si tu les donnes : ils ne sont montrés à personne ;',
        'la date de création de ton compte et celle de sa validation (chaque nouveau compte est validé à la main).',
      ],
    },
    {
      heading: 'Ce que tu y mets',
      items: [
        'Tes recettes et leurs photos sont publiques : n’importe qui peut les lire, même sans compte.',
        'Tes listes, leur photo comprise, sont privées : personne d’autre que toi ne les voit, pas même un administrateur.',
        'Chaque photo est réenregistrée avant d’être gardée : ce qu’elle cachait (le lieu de la prise de vue, l’appareil) disparaît.',
        'Une photo envoyée mais jamais utilisée est effacée au bout d’un jour.',
      ],
    },
    {
      heading: 'Ce que le serveur voit passer',
      paragraphs: [
        'Ton adresse IP, comme pour tout site. Elle sert d’abord à freiner qui essaie trop de mots de passe, crée des comptes à la chaîne ou demande trop d’e-mails : ces compteurs restent en mémoire une heure au plus et disparaissent quand le serveur redémarre.',
        'Le serveur tient aussi un journal. Chaque demande que ton navigateur envoie au site (une page, une photo, une recette) y laisse une ligne : la date et l’heure, ton adresse IP, l’adresse demandée (sans ce qui suit le « ? », où passe par exemple le lien pour changer de mot de passe), la réponse du serveur, et ce que ton navigateur dit de lui-même (son nom, sa version, sa langue). Le journal note aussi ce que fait le site (une recette créée, une demande refusée, une erreur), en désignant les comptes par leur numéro.',
        'Ton mot de passe n’y est jamais, ni ta session, ni tes cookies (il n’y en a pas). Ton nom d’utilisateur ou ton adresse e-mail ne peuvent y apparaître que dans un cas rare : deux personnes qui prennent le même au même instant, quand l’erreur qui en résulte est notée.',
        'Ce journal sert à protéger le site (repérer une attaque, comprendre après coup ce qui s’est passé) et à réparer ce qui casse. Il reste sur le serveur, seul l’administrateur peut le lire, et chaque ligne est effacée au bout de 90 jours.',
      ],
    },
    {
      heading: 'Sur ton appareil',
      paragraphs: [
        'Le site ne dépose aucun cookie. Ta connexion est gardée dans le stockage de l’onglet (sessionStorage) : elle disparaît quand tu fermes l’onglet, et ne vaut qu’une heure au plus.',
        'Sur ton appareil seulement (localStorage), le site garde aussi le brouillon d’une recette pas encore publiée, la liste que tu étais en train de créer, l’étape où tu en es en cuisine et les quantités choisies pour une recette. Rien de tout ça n’est envoyé. Le brouillon et la liste en cours sont effacés quand une autre personne se connecte sur le même appareil.',
      ],
    },
    {
      heading: 'Ce qu’il n’y a pas',
      paragraphs: [
        'Ni publicité, ni mesure d’audience, ni pisteur, ni bouton de réseau social. Les polices et les dessins viennent du site lui-même : ta visite ne passe par aucun autre service. Rien n’est vendu ni donné à qui que ce soit, et les robots des moteurs de recherche et des IA sont priés de passer leur chemin.',
      ],
    },
    {
      heading: 'Où c’est rangé',
      paragraphs: [
        `Tout est sur un serveur loué chez ${legal.host.name}, à ${legal.host.serverPlace}. Une sauvegarde est faite chaque nuit sur ce même serveur et gardée 14 jours. Les e-mails du site (mot de passe oublié, changement sur ton compte) partent de l’adresse du site, chez ${legal.mailProvider}.`,
      ],
    },
    {
      heading: 'Pour combien de temps',
      items: [
        'Ton compte et ce que tu y as mis restent tant que ton compte existe.',
        'Quand tu supprimes ton compte, tout part avec lui : tes recettes, leurs photos, tes listes. Les sauvegardes s’en effacent d’elles-mêmes dans les 14 jours.',
        'Un compte qui n’est pas validé dans les 30 jours après sa création est effacé de lui-même (l’administrateur peut l’effacer avant).',
        'Le journal du serveur garde chaque ligne 90 jours, puis l’efface (plus tôt s’il atteint 1 Go : les jours les plus anciens partent les premiers).',
        'Un lien pour changer de mot de passe ne marche que 10 minutes, une seule fois : il est effacé dès qu’il a servi, ou dans l’heure après avoir expiré.',
      ],
    },
    {
      heading: 'Tes droits',
      paragraphs: [
        'Le site garde ces données pour faire marcher ton compte, parce que tu l’as demandé ; ton adresse IP et le journal, pour protéger le site des abus et le réparer quand il casse.',
        'Depuis ta page Compte, tu peux corriger ton nom d’utilisateur, ton adresse e-mail, ton mot de passe, ton prénom et ton nom, et supprimer ton compte. Tes recettes et tes listes se modifient ou se suppriment quand tu veux.',
        `Pour tout le reste (une copie de tes données, une question, une demande d’effacement), écris à ${legal.contactEmail} : tu auras une réponse sous un mois. Si tu trouves que tes droits ne sont pas respectés, tu peux t’adresser à la CNIL (cnil.fr).`,
      ],
    },
  ],
  toAccount: 'Aller à ta page Compte',
  toLegalNotice: 'Lire les mentions légales',
} as const
