import { strings as appStrings } from '../../app/strings'

const { legal } = appStrings

// Every sentence here says what the code does; docs/legal-pages.md says where each one comes from.
// Change the code, change the page.
export const strings = {
  title: 'Confidentialité',
  updated: 'Mise à jour : 30 décembre 2026',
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
        'ton adresse e-mail, qui sert seulement à t’envoyer un lien quand tu as oublié ton mot de passe, et à te prévenir de ce qui arrive à ton compte : il est validé, il devient administrateur, ou son mot de passe, son adresse (le message part alors à l’ancienne), son nom d’utilisateur ou sa double authentification change. Un administrateur est aussi prévenu quand un nouveau compte attend ;',
        'ton mot de passe, jamais en clair : le site n’en garde qu’une empreinte, que personne ne peut relire ;',
        'ton prénom et ton nom, si tu les donnes ;',
        'la date de création de ton compte et celle de sa validation (chaque nouveau compte est validé à la main) ;',
        'le jour de ta dernière connexion, sans l’heure : il remplace le précédent à chaque fois ;',
        'si tu actives la double authentification : la clé partagée avec ton téléphone, chiffrée, l’empreinte de tes codes de secours, que personne ne peut relire, la date de sa mise en place et le moment du dernier code accepté, pour qu’il ne serve pas deux fois. Si un administrateur la remet à zéro, la date reste jusqu’à ce que tu la remettes en place.',
      ],
    },
    {
      heading: 'Ce que voient les administrateurs',
      paragraphs: [
        'Quelques membres administrent le site : ils valident les comptes, veillent sur les recettes et aident qui a perdu son téléphone.',
        'Ce qu’ils font est noté dans un journal des actions : qui, quoi, sur quel compte ou quelle recette, quand, et si ça a marché. Un code de double authentification refusé à un administrateur y laisse aussi une ligne. Ce journal désigne les comptes et les recettes par leur numéro : une fois un compte supprimé, plus rien n’y dit à qui il était. Le site retient aussi qui a nommé chaque administrateur et quand, et l’heure de son dernier passage dans l’administration.',
        'De ton compte, eux seuls voient :',
      ],
      items: [
        'ton adresse e-mail, ton prénom et ton nom si tu les as donnés, tes dates d’inscription et de validation, le jour de ta dernière connexion et si ta double authentification est active ;',
        'combien tu as de recettes et de listes, mais jamais ce qu’il y a dans tes listes, ni ton mot de passe, ni tes codes.',
      ],
    },
    {
      heading: 'Ce que tu y mets',
      items: [
        'Tes recettes et leurs photos sont publiques : n’importe qui peut les lire, même sans compte. Un administrateur peut masquer une recette : il n’y a alors plus que toi et les administrateurs pour la voir.',
        'Tes listes, leur photo comprise, sont privées : personne d’autre que toi ne les voit, pas même un administrateur.',
        'Chaque photo est réenregistrée avant d’être gardée : ce qu’elle cachait (le lieu de la prise de vue, l’appareil) disparaît.',
        'Une photo envoyée mais jamais utilisée est effacée au bout d’un jour.',
      ],
    },
    {
      heading: 'Ce que le serveur voit passer',
      paragraphs: [
        'Ton adresse IP, comme pour tout site. Elle sert d’abord à freiner qui essaie trop de mots de passe, crée des comptes à la chaîne ou demande trop d’e-mails : ces compteurs restent en mémoire une heure au plus et disparaissent quand le serveur redémarre. Les codes de double authentification refusés sont comptés par compte, sans ton adresse IP, pendant un jour au plus.',
        'Elle sert aussi à compter les visites : combien de personnes viennent chaque jour sur le site, et combien ouvrent chaque recette. Le site n’écrit que ces totaux, jamais qui est venu. Pour ne pas compter deux fois la même personne, il garde en mémoire, le temps de la journée, une empreinte de l’adresse IP qui n’est plus la même le lendemain. Les administrateurs voient les totaux ; leurs propres passages ne comptent pas.',
        'Le serveur tient aussi un journal. Chaque demande que ton navigateur envoie au site (une page, une photo, une recette) y laisse une ligne : la date et l’heure, ton adresse IP, l’adresse demandée (sans ce qui suit le « ? », où passe par exemple le lien pour changer de mot de passe), la réponse du serveur, et ce que ton navigateur dit de lui-même (son nom, sa version, sa langue). Le journal note aussi ce que fait le site (une recette créée, une demande refusée, une erreur), en désignant les comptes par leur numéro.',
        'Ton mot de passe n’y est jamais, ni ta session, ni tes cookies (il n’y en a pas). Ton nom d’utilisateur ou ton adresse e-mail ne peuvent y apparaître que dans un cas rare : deux personnes qui prennent le même au même instant, quand l’erreur qui en résulte est notée.',
        'Ce journal sert à protéger le site (repérer une attaque, comprendre après coup ce qui s’est passé) et à réparer ce qui casse. Il reste sur le serveur, seule la personne qui tient le site peut le lire, et chaque ligne est effacée au bout de 90 jours.',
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
        'Ni publicité, ni outil de mesure d’audience venu d’ailleurs, ni pisteur, ni bouton de réseau social. Les polices et les dessins viennent du site lui-même : ta visite ne passe par aucun autre service. Rien n’est vendu ni donné à qui que ce soit, et les robots des moteurs de recherche et des IA sont priés de passer leur chemin.',
      ],
    },
    {
      heading: 'Où c’est rangé',
      paragraphs: [
        `Tout est sur un serveur loué chez ${legal.host.name}, à ${legal.host.serverPlace}. Une sauvegarde est faite chaque nuit sur ce même serveur et gardée 14 jours. Les e-mails du site (mot de passe oublié, nouvelles de ton compte) partent de l’adresse du site, chez ${legal.mailProvider}.`,
      ],
    },
    {
      heading: 'Pour combien de temps',
      items: [
        'Ton compte et ce que tu y as mis restent tant que ton compte existe.',
        'Quand tu supprimes ton compte, tout part avec lui : tes recettes, leurs photos, tes listes. Les sauvegardes s’en effacent d’elles-mêmes dans les 14 jours.',
        'Un compte qui n’est pas validé dans les 30 jours après sa création est effacé de lui-même (un administrateur peut l’effacer avant).',
        'Ta double authentification (la clé et les codes de secours) est effacée quand tu la désactives, quand un administrateur la remet à zéro ou quand ton compte est supprimé.',
        'Le journal des actions des administrateurs garde chaque ligne un an.',
        'Le nombre de visites de chaque jour est gardé 24 mois ; celui d’une recette supprimée part avec elle.',
        'L’heure du dernier passage d’un administrateur dans l’administration est effacée au plus tard une heure et quart après.',
        'Le journal du serveur garde chaque ligne 90 jours, puis l’efface (plus tôt s’il atteint 1 Go : les jours les plus anciens partent les premiers).',
        'Un lien pour changer de mot de passe ne marche que 10 minutes, une seule fois : il est effacé dès qu’il a servi, ou dans l’heure après avoir expiré.',
      ],
    },
    {
      heading: 'Tes droits',
      paragraphs: [
        'Le site garde ces données pour faire marcher ton compte, parce que tu l’as demandé ; ton adresse IP et les journaux, pour protéger le site des abus, le réparer quand il casse et savoir s’il sert.',
        'Depuis ta page Compte, tu peux corriger ton nom d’utilisateur, ton adresse e-mail, ton mot de passe, ton prénom et ton nom, et supprimer ton compte. Tes recettes et tes listes se modifient ou se suppriment quand tu veux.',
        `Pour tout le reste (une copie de tes données, une question, une demande d’effacement), écris à ${legal.contactEmail} : tu auras une réponse sous un mois. Si tu trouves que tes droits ne sont pas respectés, tu peux t’adresser à la CNIL (cnil.fr).`,
      ],
    },
  ],
  toAccount: 'Aller à ta page Compte',
  toLegalNotice: 'Lire les mentions légales',
} as const
