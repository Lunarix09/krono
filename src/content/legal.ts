/* Textes légaux et constantes de contact de Kröno.
   Les textes sont des bases de travail : à faire relire par un juriste avant publication.
   Quand un texte change, augmente sa version : les utilisateurs devront l'accepter à nouveau. */

export type LegalAgreementType = "terms_of_service" | "privacy_policy" | "cookie_policy";

export type LegalSection = { title: string; paragraphs: string[] };

export type LegalDocument = {
     type: LegalAgreementType;
     version: string;
     title: string;
     shortTitle: string;
     updatedAt: string;
     sections: LegalSection[];
};

/* Adresse affichée et utilisée par défaut pour le formulaire de contact.
   À remplacer par l'adresse réelle de Kröno. */
export const CONTACT_EMAIL = "contact@krono.app";

export const LEGAL_UPDATED = "20 décembre 2026";

export const CONTACT_SUBJECTS = [
     "Question générale",
     "Problème technique",
     "Confidentialité et données",
     "Partenariat",
     "Autre",
];

export const TERMS_DOCUMENT: LegalDocument = {
     type: "terms_of_service",
     version: "1.0",
     title: "Conditions générales d'utilisation",
     shortTitle: "CGU",
     updatedAt: LEGAL_UPDATED,
     sections: [
          {
               title: "1. Objet",
               paragraphs: [
                    "Kröno est une plateforme en ligne pour créer, personnaliser et partager un CV, un portfolio et une identité professionnelle. Les présentes conditions générales d'utilisation (CGU) définissent les règles d'accès et d'utilisation du service. En créant un compte, vous les acceptez sans réserve.",
               ],
          },
          {
               title: "2. Compte et accès",
               paragraphs: [
                    "Vous devez fournir des informations exactes et les garder à jour. Vous êtes responsable de la confidentialité de vos identifiants.",
                    "Un compte est personnel. Le service est réservé aux personnes âgées de 16 ans ou plus. Vous pouvez supprimer votre compte à tout moment depuis les paramètres.",
               ],
          },
          {
               title: "3. Contenus publiés",
               paragraphs: [
                    "Vous restez propriétaire des contenus que vous ajoutez : textes, images, CV et projets. Vous garantissez disposer des droits nécessaires pour les publier.",
                    "Kröno héberge et affiche ces contenus uniquement pour fournir le service. Vous choisissez ce qui est public et ce qui reste privé.",
               ],
          },
          {
               title: "4. Utilisation acceptable",
               paragraphs: [
                    "Il est interdit de publier un contenu illégal, trompeur ou portant atteinte aux droits d'autrui, d'usurper l'identité d'un tiers, d'envoyer du spam, de perturber le service ou de tenter d'accéder au compte d'un autre utilisateur.",
               ],
          },
          {
               title: "5. Offres et tarifs",
               paragraphs: [
                    "Certaines fonctionnalités sont gratuites, d'autres payantes. Les prix et le contenu des offres sont affichés avant tout achat.",
                    "Les abonnements peuvent être résiliés à tout moment. Les sommes dues pour la période en cours restent acquises.",
               ],
          },
          {
               title: "6. Disponibilité et responsabilité",
               paragraphs: [
                    "Kröno fait son possible pour assurer la disponibilité du service. Le service peut être interrompu pour maintenance ou en cas de force majeure.",
                    "Kröno ne garantit pas un résultat de recrutement ni l'exhaustivité des informations affichées sur la plateforme.",
               ],
          },
          {
               title: "7. Données personnelles",
               paragraphs: [
                    "Les données personnelles sont traitées conformément à la politique de confidentialité, accessible depuis le pied de page.",
               ],
          },
          {
               title: "8. Modification des CGU",
               paragraphs: [
                    "Les CGU peuvent évoluer. Chaque version est datée et archivée. En cas de changement important, vous êtes informé et votre accord est demandé à nouveau avant de continuer à utiliser le service.",
               ],
          },
          {
               title: "9. Résiliation",
               paragraphs: [
                    "Vous pouvez cesser d'utiliser le service et supprimer votre compte à tout moment. Kröno peut suspendre un compte en cas de manquement grave aux présentes conditions, après information lorsque cela est possible.",
               ],
          },
          {
               title: "10. Droit applicable",
               paragraphs: [
                    "Les présentes conditions sont soumises au droit du pays d'établissement de l'éditeur de Kröno. En cas de litige, une solution amiable sera recherchée avant toute action judiciaire.",
               ],
          },
     ],
};

export const PRIVACY_DOCUMENT: LegalDocument = {
     type: "privacy_policy",
     version: "1.0",
     title: "Politique de confidentialité",
     shortTitle: "Politique de confidentialité",
     updatedAt: LEGAL_UPDATED,
     sections: [
          {
               title: "1. Responsable du traitement",
               paragraphs: [
                    "Kröno est responsable des données personnelles traitées sur la plateforme. Pour toute question, utilisez le formulaire de contact du pied de page.",
               ],
          },
          {
               title: "2. Données collectées",
               paragraphs: [
                    "Compte : nom d'utilisateur, adresse email, mot de passe chiffré, sessions de connexion.",
                    "Profil : CV, expériences, formations, compétences, langues, projets, photo et liens que vous ajoutez.",
                    "Usage : journaux techniques, adresse IP, navigateur, date de connexion, événements sur vos documents partagés.",
                    "Paiement : géré par un prestataire de paiement. Kröno ne stocke pas votre numéro de carte.",
               ],
          },
          {
               title: "3. Finalités et bases légales",
               paragraphs: [
                    "Fournir le service et afficher vos documents : exécution du contrat.",
                    "Sécuriser les comptes et prévenir les abus : intérêt légitime.",
                    "Envoyer des messages liés au service : exécution du contrat ou consentement.",
                    "Respecter nos obligations légales : obligation légale.",
               ],
          },
          {
               title: "4. Durée de conservation",
               paragraphs: [
                    "Les données de compte sont conservées tant que le compte est actif. Après suppression, elles sont effacées sous 30 jours, sauf obligation légale ou preuve de consentement.",
                    "Les journaux de sécurité sont conservés 12 mois.",
               ],
          },
          {
               title: "5. Partage des données",
               paragraphs: [
                    "Les données sont accessibles aux seuls prestataires techniques nécessaires au service : hébergement, base de données, envoi d'emails. Elles ne sont jamais vendues.",
                    "Elles peuvent être communiquées aux autorités sur demande légale.",
               ],
          },
          {
               title: "6. Sécurité",
               paragraphs: [
                    "Les échanges sont chiffrés en transit. Les accès sont limités et les sessions peuvent être révoquées à distance depuis votre compte.",
                    "Aucun système n'est infaillible : utilisez un mot de passe unique pour Kröno.",
               ],
          },
          {
               title: "7. Vos droits",
               paragraphs: [
                    "Vous disposez d'un droit d'accès, de rectification, d'effacement, de portabilité, de limitation et d'opposition. Vous pouvez retirer votre consentement à tout moment.",
                    "Vous pouvez aussi saisir l'autorité de protection des données compétente.",
               ],
          },
          {
               title: "8. Cookies",
               paragraphs: [
                    "Kröno utilise uniquement les cookies nécessaires au fonctionnement : session et sécurité. Les outils de mesure d'audience, s'ils sont ajoutés, seront activés après votre consentement.",
               ],
          },
          {
               title: "9. Contact",
               paragraphs: [
                    "Pour exercer vos droits ou poser une question, ouvrez le modal Contact du pied de page.",
               ],
          },
     ],
};

export const COOKIE_DOCUMENT: LegalDocument = {
     type: "cookie_policy",
     version: "1.0",
     title: "Politique cookies",
     shortTitle: "Politique cookies",
     updatedAt: LEGAL_UPDATED,
     sections: [
          {
               title: "1. Ce que sont les cookies",
               paragraphs: [
                    "Un cookie est un petit fichier déposé dans votre navigateur. Kröno l'utilise pour garder votre session active et mémoriser vos choix.",
               ],
          },
          {
               title: "2. Cookies strictement nécessaires",
               paragraphs: [
                    "Session et sécurité : ils maintiennent votre connexion et protègent votre compte. Ils sont toujours actifs.",
                    "Préférence de consentement : il mémorise votre choix sur les cookies pour ne pas vous redemander à chaque visite.",
               ],
          },
          {
               title: "3. Mesure d'audience",
               paragraphs: [
                    "Si des outils de mesure d'audience sont ajoutés, ils ne seront activés qu'après votre accord. Aucun cookie publicitaire n'est déposé par Kröno.",
               ],
          },
          {
               title: "4. Gérer vos choix",
               paragraphs: [
                    "Vous pouvez accepter ou refuser les cookies non essentiels à tout moment depuis le bandeau cookies. Vous pouvez aussi supprimer les cookies dans les réglages de votre navigateur.",
               ],
          },
          {
               title: "5. Durée",
               paragraphs: [
                    "Votre préférence est conservée pendant six mois. Elle est redemandée si cette politique change de version.",
               ],
          },
     ],
};

export const LEGAL_DOCUMENTS = {
     terms_of_service: TERMS_DOCUMENT,
     privacy_policy: PRIVACY_DOCUMENT,
     cookie_policy: COOKIE_DOCUMENT,
} as const;

/* Clé du stockage local et du cookie qui garde le choix de l'utilisateur. */
export const COOKIE_CONSENT_KEY = "krono_cookie_consent";
export const COOKIE_CONSENT_MAX_AGE = 60 * 60 * 24 * 180; // 6 mois

export type CookieConsent = {
     version: string;
     necessary: true;
     analytics: boolean;
     date: string;
};

export function parseCookieConsent(raw: string | null | undefined): CookieConsent | null {
     if (!raw) return null;
     try {
          const value = JSON.parse(decodeURIComponent(raw));
          if (!value || typeof value !== "object") return null;
          if (value.version !== COOKIE_DOCUMENT.version) return null;
          return {
               version: value.version,
               necessary: true,
               analytics: Boolean(value.analytics),
               date: typeof value.date === "string" ? value.date : new Date().toISOString(),
          };
     } catch {
          return null;
     }
}
