export const UNKNOWN_ERROR = 'Le problème vient de Nocio, pas de vous. Réessayez dans un instant.';

const MESSAGES: Partial<Record<string, string>> = {
  NETWORK: 'Nocio ne répond pas. Vérifiez votre connexion, puis réessayez.',
  TOO_MANY_REQUESTS: 'Trop de tentatives. Patientez un instant avant de réessayer.',

  'AUTH.UNAUTHENTICATED': 'Votre session a expiré. Reconnectez-vous.',
  'REQUEST.TOO_LARGE': 'Ce texte est trop long. Raccourcissez-le, puis réessayez.',

  'TICKET.NOT_FOUND': "Ce ticket n'existe plus.",
  'TICKET.TITLE_REQUIRED': 'Donnez un titre au ticket.',
  'TICKET.TITLE_TOO_LONG': 'Ce titre est trop long. Raccourcissez-le, puis réessayez.',
  'TICKET.INVALID_DUE_DATE': "Cette date n'existe pas. Choisissez-en une autre.",
  'TICKET.INVALID_POSITION': "Cette place n'existe pas dans la colonne.",

  'CATEGORY.NOT_FOUND': "Cette catégorie n'existe plus.",
  'CATEGORY.NAME_REQUIRED': 'Donnez un nom à la catégorie.',
  'CATEGORY.NAME_TOO_LONG': 'Ce nom est trop long. Raccourcissez-le, puis réessayez.',
  'CATEGORY.NAME_ALREADY_USED': 'Une catégorie porte déjà ce nom.',
  'CATEGORY.INVALID_COLOR': "Cette couleur n'existe pas. Choisissez-en une autre.",

  'GUEST_GROUP.NOT_FOUND': 'Ces invités ne sont plus sur la liste.',
  'GUEST_GROUP.NAME_REQUIRED': 'Donnez un nom à ce groupe.',
  'GUEST_GROUP.NAME_TOO_LONG': 'Ce nom est trop long. Raccourcissez-le, puis réessayez.',
  'GUEST_GROUP.EMPTY': 'Gardez au moins une personne, ou supprimez ces invités.',
  'GUEST_GROUP.TOO_LARGE': 'Vingt personnes maximum par groupe. Faites-en plusieurs.',
  'GUEST.NOT_FOUND': "Cette personne n'est plus dans ce groupe.",
  'GUEST.NAME_REQUIRED': 'Donnez un nom à cette personne.',
  'GUEST.NAME_TOO_LONG': 'Ce nom est trop long. Raccourcissez-le, puis réessayez.',

  'TABLE.NOT_FOUND': "Cette table n'existe plus.",
  'TABLE.NAME_REQUIRED': 'Donnez un nom à la table.',
  'TABLE.NAME_TOO_LONG': 'Ce nom est trop long. Raccourcissez-le, puis réessayez.',
  'TABLE.INVALID_SEAT_COUNT': 'Une table a de 2 à 20 places.',
  'TABLE.NOT_ENOUGH_SEATS':
    "Il n'y a pas assez de places à cette table. Ajoutez des places ou retirez quelqu'un.",
  'TABLE.COUPLE_TABLE_ALREADY_EXISTS': 'Vous êtes déjà à une autre table.',
  'TABLE.GUEST_DECLINED': 'Une de ces personnes ne vient pas. Choisissez-en une autre.',
  'TABLE.GUEST_NOT_FOUND': "Une de ces personnes n'est plus sur la liste.",

  'AMOUNT.INVALID': 'Ce montant n’est pas possible. Un million d’euros maximum.',
  'BUDGET_ITEM.NOT_FOUND': "Cette dépense n'existe plus.",
  'BUDGET_ITEM.NAME_REQUIRED': 'Donnez un nom à la dépense.',
  'BUDGET_ITEM.NAME_TOO_LONG': 'Ce nom est trop long. Raccourcissez-le, puis réessayez.',
  'QUOTE.NOT_FOUND': "Ce devis n'existe plus.",
  'QUOTE.PRICE_REQUIRED': 'Indiquez un prix fixe, un prix par personne, ou les deux.',
  'QUOTE.VENDOR_NAME_REQUIRED': 'Donnez le nom du prestataire.',
  'QUOTE.VENDOR_NAME_TOO_LONG': 'Ce nom est trop long. Raccourcissez-le, puis réessayez.',

  'WEDDING.NOT_FOUND': "Vous n'avez pas encore de mariage.",
  'WEDDING.INVITATION_NOT_FOUND': 'Ce code ne correspond à aucun mariage. Vérifiez-le.',
  'WEDDING.ALREADY_JOINED': 'Vous avez déjà un mariage.',
  'WEDDING.INVALID_DATE': "Cette date n'existe pas. Choisissez-en une autre.",

  INVALID_EMAIL_OR_PASSWORD: 'Email ou mot de passe incorrect.',
  INVALID_EMAIL: "Cet email n'est pas valide.",
  PASSWORD_TOO_SHORT: 'Ce mot de passe est trop court.',
  PASSWORD_TOO_LONG: 'Ce mot de passe est trop long.',
  INVALID_TOKEN: "Ce lien n'est plus valable. Demandez-en un nouveau.",
};

export const errorMessage = (code: string): string => MESSAGES[code] ?? UNKNOWN_ERROR;
