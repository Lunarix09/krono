import {
  pgTable, text, varchar, integer, boolean, timestamp,
  uuid, jsonb, pgEnum, index, unique,
  uniqueIndex,
  inet,
  real,
  customType
} from "drizzle-orm/pg-core"

// Colonne binaire (bytea) pour stocker les PDF directement en base.
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});
import { relations, sql } from "drizzle-orm"
import { StructuredJobContext } from "@/utils/ai/job-context/schema"

// ===================================================================
// ENUMS : types énumérés pour les différentes entités
// ===================================================================

export const documentType  = pgEnum('document_type',  ['resume', 'portfolio'])
export const templateType  = pgEnum('template_type',  ['resume', 'portfolio', 'both'])
// Niveau de compétence normalisé (évite les integers libres 0-100 non contraints)
export const skillLevel    = pgEnum('skill_level',    ['débutant', 'intermediaire', 'avancé', 'expert'])
export const docsEventType = pgEnum('document_event_type', ["view", "project_click","download","external_link_click", "session_start", "session_end", "scroll_25","scroll_50","scroll_75", "scroll_100"]);

// Type de document / accord légal.
export const agreementTypeEnum = pgEnum( "agreement_type", ["terms_of_service", "privacy_policy", "ai_data_processing", "cookie_policy", "marketplace_terms", "other"]);

// État de l'accord utilisateur.
export const agreementStatusEnum = pgEnum( "agreement_status", ["accepted","rejected", "revoked"]);

export const applicationStatusEnum = pgEnum("application_status", ["draft", "applied", "interview", "offer", "rejected", "withdrawn"]);

export const engagementTypeEnum = pgEnum("engagement_type", [
  "leadership",
  "volunteering",
  "association",
  "club",
  "other",
]);

// ===================================================================
// USERS : table pour stocker les informations des utilisateurs
// ===================================================================

export const users = pgTable('users', {
  id:            uuid('id').defaultRandom().primaryKey(),
  email:         text('email').notNull().unique(),      // CORRECTION : unique manquant
  user_name:     text("user_name"),
  password_hash: text('password_hash').notNull(),
  avatarId:      uuid("avatarId"),
  role:          text("role").notNull(),
  is_active:     boolean('is_active').notNull().default(true),
  created_at:    timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:    timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  last_login:    timestamp('last_login', { withTimezone: true })
})

// session servira à stocker les sessions des utilisateurs connectés, avec un token unique pour chaque session et une référence à l'utilisateur correspondant. Cela permettra de gérer les connexions et les autorisations dans l'application.

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  // expires: timestamp("expires", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { mode: "date", withTimezone: true, }).notNull(),

  // Metadata
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),

  // Informations dérivées
  deviceType: text("device_type"),
  browser: text("browser"),
  os: text("os"),

  country: text("country"),
  city: text("city"),

  lastActiveAt: timestamp("last_active_at", { mode: "date", withTimezone: true, }).notNull(),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true, }).defaultNow().notNull(),
  revokedAt: timestamp("revoked_at", { mode: "date", withTimezone: true, }),
},
(table) => [
  index("sessions_user_id_idx").on(table.userId),
  index("sessions_expires_idx").on(table.expiresAt),
],
);

export const verificationTokens = pgTable("verification_tokens", {
  identifier:   varchar("identifier", { length: 255 }).notNull(),
  token:        varchar("token", { length: 255 }).notNull().unique(),
  resetCode:    varchar("reset_code"),
  expires:      timestamp("expires", { withTimezone: true }).notNull().defaultNow(),
});

// ===================================================================
// SPACES : espaces de travail pour les utilisateurs, il centralise les informations de profil, CV, portfolio, projets, etc. pour chaque utilisateur
// ===================================================================
export const spaces = pgTable("spaces", {
  id:           uuid('id').defaultRandom().primaryKey(),
  user_id:      uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name:         text("name").notNull(), // nom de l'identité,ex: SoftWare Engeneer
  goal:         text("goal"),
  occupation:   text("occupation"),
  domains:      jsonb("domains").default([]).$type<string[]>(), // ex: ["Développement Web", "Data Science"]
  profil_id:    uuid("profil_id"),
  resume_id:    uuid("resume_id"),
  portfolio_id: uuid("portfolio_id"),
  meta_data:    jsonb("meta_data").default({}).$type<Record<string, any>>(),
  last_opening: timestamp('last_opening', { withTimezone: true }).notNull().defaultNow(),
  created_at:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

// ===================================================================
// PROFILS : informations publiques de l'utilisateur (séparées du compte pour la sécurité)
// ===================================================================

export const profils = pgTable('profils', {
  id:           uuid('id').defaultRandom().primaryKey(),
  user_id:      uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }), //.unique() CORRECTION : unique (1 profil / user) + cascade
  space_id:     uuid('space_id').notNull().references(() => spaces.id, { onDelete: 'cascade' }), //.unique() CORRECTION : unique (1 profil / user) + cascade
  is_main:      boolean("is_main").default(false).notNull(),
  first_name:   text('first_name'),
  last_name:    text('last_name'),
  headline:     text('headline'),
  level:        text("level").$type<"junior" | "intermediate" | "senior" | "expert">(),
  bio:          text('bio'),
  location:     text('location'),
  email:        text('email'),
  website:      text('website'),
  phone:        text('phone'),
  avatarId:     uuid('avatarId').references(() => avatar.id, { onDelete: 'set null' }),
  social_links: jsonb('social_links').default({}).$type<Record<string, string>>(), // Format : {platform('linkedin'|'github'|'twitter'|'other'): url}
  availability: text('availability'),
  created_at:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
},
  (table) => ({
    oneMainPerSpace: uniqueIndex("profiles_one_main_per_space_idx",).on(table.space_id).where(sql`${table.is_main} = true`)
    // pour chaque space_id, il ne peut y avoir qu’un seul profil avec is_main = true
  })
)

// ─── TEMPLATES ────────────────────────────────────────────────────────────────
// Modèles de mise en page disponibles (Éditorial, Bento, Minimal, etc.)

export const templates = pgTable('templates', {
  id:          uuid('id').defaultRandom().primaryKey(),
  name:        text('name').notNull(),
  slug:        text('slug').notNull().unique(),         // CORRECTION : unique manquait
  description: text('description'),
  type:        templateType('type').notNull(), // CV, Portfolio ou les deux
  preview_url: text('preview_url'),                    // AJOUT : image de prévisualisation
  is_premium:  boolean('is_premium').notNull().default(false), // AJOUT : modèles payants
  is_active:   boolean('is_active').notNull().default(false),
  created_at:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

// ===================================================================
// THEMES : jeux de couleurs applicables à un template
// ===================================================================

export const themes = pgTable('themes', {
  id:         uuid('id').defaultRandom().primaryKey(),
  name:       text('name').notNull(),
  is_premium: boolean('is_premium').notNull().default(false),
  is_active:  boolean('is_active').notNull().default(false),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

export const documentStructures = pgTable("document_structures", {
  id:       uuid("id").defaultRandom().primaryKey(),
  is_active: boolean("is_active").notNull().default(true),
  type:     documentType('type').notNull(),

  value:    varchar("value", { length: 50 }).notNull().unique(),
  label:    varchar("label", { length: 100 }).notNull(),
  description: text("description").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ===================================================================
// DOCUMENTS : instance de CV ou Portfolio créée par un utilisateur
// ===================================================================

export const documents = pgTable('documents', {
  id:           uuid('id').defaultRandom().primaryKey(),
  user_id:      uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }), // Quand un utilisateur est supprimé, ses documents le sont aussi
  space_id:      uuid('space_id').notNull().references(() => spaces.id, { onDelete: 'cascade' }), // Quand une identité est supprimé, ses documents le sont aussi
  type:         documentType('type').notNull(),
  is_main_resume:   boolean('is_main_resume').notNull().default(false),
  is_published: boolean('is_published').notNull().default(false),
  title:        text('title'), // ex: "CV de Jean Dupont", "Portfolio de Marie Curie"
  slug:         text('slug'),    
  description:  text('description'),                      // CORRECTION : doit être unique par user (voir index ci-dessous)
  profil_Id:    uuid('profil_id').references(() => profils.id, { onDelete: 'set null' }), // CORRECTION : set null si profil supprimé
  template_id:  uuid('template_id').references(() => templates.id, { onDelete: 'set null' }), // CORRECTION : set null si template supprimé
  theme_id:     uuid('theme_id').references(() => themes.id, { onDelete: 'set null' }),
  structureId: uuid("structure_id").references(() => documentStructures.id, { onDelete: "restrict",}),
  storage_path: text("storage_path"), // chemin du fichier PDF généré dans le bucket Supabase Storage
  // Métadonnées SEO optionnelles  
  views_count: integer('views_count').notNull().default(0), // pour suivre le nombre de vues d'un document
  downloads_count: integer('downloads_count').default(0), // pour suivre le nombre de téléchargements du CV au format PDF
  meta_data: 	  jsonb('meta_data').default({}).$type<Record<string, string[]>>(), // {"experiencesId": [],"Distinction": [],"skillsId": [],"interestsId": [], "languagesId": [], "awardsId": [], "projectsId": []} 
  created_at:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, (t) => ({
  slugUniq:  unique().on(t.user_id, t.slug), // cette contrainte garantit que chaque utilisateur ne peut pas avoir deux documents avec le même slug
  mainCvIdx: index('documents_main_cv_idx').on(t.user_id, t.is_main_resume), // pour accélérer la recherche du CV principal d'un utilisateur, exemple : db.documents.findFirst({ where: { user_id, is_main_cv: true } })
  //   unique().on(t.user_id).where(eq(t.is_main_cv, true)) // ALTERNATIVE : contrainte d'unicité conditionnelle (PostgreSQL supporte ça) pour garantir qu'il n'y a qu'un seul CV principal par utilisateur
  
  userIdx:   index('documents_user_idx').on(t.user_id), // index pour accélérer les requêtes par utilisateur
  // en clair userIdx fonctionne comme un index secondaire sur la colonne user_id, ce qui rend les recherches de documents par utilisateur plus rapides, tandis que 
  // slugUniq garantit que chaque utilisateur ne peut pas avoir deux documents avec le même slug, ce qui est important pour l'URL du document (ex: /jean-dupont/cv)

  createdAtIdx: index('documents_created_at_idx').on(t.created_at) // index pour accélérer les requêtes de documents récents (ex: pour le dashboard ou les statistiques globales)
}))

// ===================================================================
// DOCUMENT EVENTS : table pour suivre les interactions avec les documents (vues, téléchargements, etc.) et alimenter les statistiques du dashboard
// ce n'est pas un historique complet, mais plutôt un suivi des événements clés pour les statistiques
// ===================================================================

export const documentEvents = pgTable('document_events', {
  id:           uuid('id').defaultRandom().primaryKey(),
  document_id:  uuid('document_id').notNull().references(() => documents.id, { onDelete: 'cascade' }),
  type:         docsEventType('type').notNull(), // profile_view, project_click, cv_download, external_link_click, session_start, session_end
  session_id:   uuid("session_id") .notNull(),  
  token_hashed: varchar("token_hashed", { length: 128 }).notNull(),
  meta_data:    jsonb('meta_data').default({}).$type<Record<string, string>>(), // ex: {user_agent: string, ip_address: string} pour les vues, ou {format: "pdf"} pour les téléchargements
  occurred_at:  timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("document_events_document_idx").on(t.document_id),
  index("document_events_session_idx").on(t.session_id),
  index("document_events_occurred_idx").on(t.occurred_at),
  uniqueIndex("document_events_unique_progress_idx").on(
    t.document_id,
    t.session_id,
    t.type
  ),
  index("document_events_document_occurred_idx").on(t.document_id, t.occurred_at),
  index("document_events_token_idx").on(t.token_hashed),    
]);

export const documentSessions = pgTable("document_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),

  document_id: uuid("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  
  token_hashed: varchar("token_hashed", { length: 128 }).notNull(),

  started_at: timestamp("started_at", {withTimezone: true}).defaultNow().notNull(),

  last_seen_at: timestamp("last_seen_at", {withTimezone: true}).defaultNow().notNull(),

  ended_at: timestamp("ended_at", {withTimezone: true}),

  /*
  * Temps d'activité calculé côté serveur.
  */
  active_duration_seconds: integer("active_duration_seconds").default(0).notNull(),

  created_at: timestamp("created_at", {withTimezone: true}).defaultNow().notNull(),

  updated_at: timestamp("updated_at", {withTimezone: true}).defaultNow().notNull(),
},
(table) => [
  index("document_sessions_document_idx").on(table.document_id),
  index("document_sessions_last_seen_idx").on(table.last_seen_at),  
  index("document_sessions_token_idx").on(table.token_hashed), 
]
);

export const documentAnalytics = pgTable(
  "document_analytics",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    document_id: uuid("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),

    user_id: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade"}),

    space_id: uuid("space_id").notNull().references(() => spaces.id, { onDelete: "cascade" }),

    /**
     * Nombre total de visites.
     */
    visitors: integer("visitors").default(0).notNull(),

    unique_visitors: integer("unique_visitors").default(0).notNull(),

    total_downloads: integer("total_downloads").default(0).notNull(),

    // Temps total passé sur le document en secondes
    total_view_duration: real("total_view_duration").default(0).notNull(),

    average_view_duration: real("average_view_duration").default(0).notNull(),

    // Nombre de visiteurs ayant atteint chaque niveau de scroll.
    scroll_25: integer("scroll_25").default(0).notNull(),

    scroll_50: integer("scroll_50").default(0).notNull(),

    scroll_75: integer("scroll_75").default(0).notNull(),

    scroll_100: integer("scroll_100").default(0).notNull(),

    // Dernière activité enregistrée.
    lastViewed_at: timestamp("last_viewed_at", { withTimezone: true }),

    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),

    updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },

  (table) => ({
    documentIdx: index("document_analytics_document_idx").on(table.document_id),

    userIdx: index("document_analytics_user_idx").on(table.user_id),

    spaceIdx: index("document_analytics_space_idx").on(table.space_id),

    documentUniqueIdx: uniqueIndex("document_analytics_document_unique_idx")
    .on(table.document_id),
  })
);

// ===================================================================
// EXPERIENCES : table pour stocker les expériences professionnelles des utilisateurs
// ===================================================================

export const experiences = pgTable('experiences', {
  id:          uuid('id').defaultRandom().primaryKey(),
  user_id:     uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title:       text('title').notNull(),
  company:     text('company'),
  location:    text('location'),
  start_date:  timestamp('start_date', { withTimezone: true }),
  end_date:    timestamp('end_date', { withTimezone: true }),                  // null si is_current = true
  description: text('description'),
  is_current:  boolean('is_current').notNull().default(false),
  order:       integer('order').notNull().default(0),
  created_at:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('experiences_user_idx').on(t.user_id),
}))

// ===================================================================
// EDUCATIONS : table pour stocker les formations des utilisateurs
// ===================================================================

export const educations = pgTable('educations', {
  id:             uuid('id').defaultRandom().primaryKey(),
  user_id:        uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  is_certification:  boolean('is_certification').notNull().default(false), // true si c'est un diplôme officiel, false si c'est une formation ou un cours en ligne
  school:         text('school').notNull(),
  degree:         text('degree'), // ex. "Licence Informatique", "Master Marketing"
  college:        text('college'), // ex. "Oxford" ou pour les certifications en ligne "Coursera", "Udemy"
  location:       text('location'),
  obtaining_year: timestamp("obtaining_year", { withTimezone: true }),
  is_current:     boolean("is_current").notNull().default(false),
  order:          integer('order').notNull().default(0),
  created_at:     timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:      timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('educations_user_idx').on(t.user_id),
}))

// ===================================================================
// SKILLS : table pour stocker les compétences des utilisateurs
// ===================================================================

export const skills = pgTable('skills', {
  id:         uuid('id').defaultRandom().primaryKey(),
  user_id:    uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type:       text('type').notNull().default("hard"),
  name:       text('name').notNull(),
  level:      text('level'),                     // CORRECTION : enum au lieu de integer
  features:   text("features"), // FrontEnd:React,NodeJs,TS
  category:   text('category'),                        // ex: "Frontend", "Design", "Langues"
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('skills_user_idx').on(t.user_id),
}))

// ===================================================================
// REFERENCE : table pour stocker les références
// ===================================================================

export const references = pgTable('references', {
  id:         uuid('id').defaultRandom().primaryKey(),
  user_id:    uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name:       text('name').notNull(),
  title:      text('title'),    
  structure:   text("structure"), // Université, Entreprise
  contact:    text('contact'),      // ex: tel mail
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('references_user_idx').on(t.user_id),
}))

// ===================================================================
// LANGUAGES : table pour stocker les langues parlées par les utilisateurs
// ===================================================================

export const languages = pgTable('languages', {
  id:         uuid('id').defaultRandom().primaryKey(),
  user_id:    uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name:       text('name').notNull(), // ex: "Français", "Anglais", "Espagnol"
  level:      text('level'), // ex: "A1", "A2", "B1", "B2", "C1", "C2"
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('languages_user_idx').on(t.user_id),
}))

// ===================================================================
// INTERESTS : table pour stocker les intérêts des utilisateurs
// ===================================================================

export const interests = pgTable('interests', {
  id:         uuid('id').defaultRandom().primaryKey(),
  user_id:    uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  meta_data: 	jsonb('meta_data').default([]).$type<string[]>(), // ["Intelligence Artificielle", "Open Source", "Voyages", etc.]
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('interests_user_idx').on(t.user_id),
}))

// ===================================================================
// AWARDS : table pour stocker les récompenses des utilisateurs
// ===================================================================

export const awards = pgTable('awards', {
  id:          uuid('id').defaultRandom().primaryKey(),
  user_id:     uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title:       text('title').notNull(),
  issuer:      text('issuer'),    // organisme émetteur issuer suer signifie "délivré par"
  obtaining_date:        timestamp('obtaining_date', { withTimezone: true }),
  description: text('description'),
  url:         text('url'),                            // AJOUT : lien vers la certification
  created_at:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('awards_user_idx').on(t.user_id),
}))

// ===================================================================
// PROJECTS : table pour stocker les projets des utilisateurs
// ===================================================================

export const projects = pgTable('projects', {
  id:             uuid('id').defaultRandom().primaryKey(),
  user_id:        uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title:          text('title'),
  description:    text('description'),
  coverImageId:   uuid('coverImageId'),
  link:           text('link'),
  skills:         jsonb('skills').default([]).$type<string[]>(),
  period:         text('period'),
  start_date:     timestamp('start_date', {withTimezone: true}),
  end_date:       timestamp('end_date', {withTimezone:true}),
  galleryImagesId:jsonb('galleryImagesId').default([]).$type<string[]>(),
  participants:   jsonb('participants').default([]).$type<string[]>(), 
  docsSupId:      jsonb('docsSupId').default([]).$type<string[]>(),
  order:          integer('order').notNull().default(0),
  created_at:     timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:      timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('projects_user_idx').on(t.user_id),
}))

// ===================================================================
// PROJECTS ASSETS : table pour stocker les ressources associées aux projets
// ===================================================================

export const projects_assets = pgTable('projects_assets', {
  id:          uuid('id').defaultRandom().primaryKey(),
  user_id:     uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  asset_url:   text('asset_url').notNull(),
  type:        text('type').notNull(), // ex: "image", "video", "document"
  role:        text('role'), // ex: "coverImage", "galleryImage", "documentation"
  order:       integer('order').notNull().default(0),
  created_at:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('users_assets_user_idx').on(t.user_id),
}))

// ===================================================================
// AVATAR : table pour stocker les avatars et images de profil des utilisateurs
// ===================================================================

export const avatar = pgTable("avatar", {
  id:          uuid('id').defaultRandom().primaryKey(),
  user_id:     uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  space_id:    uuid('space_id').references(() => spaces.id, { onDelete: 'cascade' }),
  image_url:   text('image_url').notNull(),
  role:        text('role'), // ex: "profileImage", "coverImage", "userImage"
  order:       integer('order').notNull().default(0),
  created_at:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index('avatar_user_idx').on(t.user_id),
}));

/* =========================================================
  PUBLICATION: table pour stocker les publications scientifiques, articles, livres, rapports, etc. des utilisateurs
=========================================================
 */

export const publications = pgTable(
  "publications",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),

    title: varchar("title", { length: 255 }).notNull(),

    authors: text("authors"),

    publisher: varchar("publisher", { length: 255 }),

    publicationType: varchar("publication_type", { length: 100 }),

    publicationDate: timestamp("publication_date", { mode: "date", withTimezone: true }),

    doi: varchar("doi", { length: 255 }), // ex : "10.1000/xyz123"

    url: text("url"),

    description: text("description"),

    createdAt: timestamp("created_at", { withTimezone: true, mode: "date"}).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date", }).defaultNow().notNull(),
  },
  (table) => [
    index("publications_user_id_idx").on(table.userId),
  ],
);

/* =========================================================
  ENGAGEMENTS : table pour stocker les engagements communautaires, activités de leadership, associations, clubs, activités bénévoles ou extra-académiques des utilisateurs
=========================================================
 */
// un bon mot pour désigner leadership, association, club, activité bénévole ou extra academique, etc.
//  qui montre l'engagement et les compétences de l'utilisateur en dehors du travail ou des études 
// est : "engagement communautaire" ou "activités de leadership". Cela englobe les rôles de responsabilité, les initiatives, les projets et les contributions à des organisations ou des causes.
export const engagements = pgTable(
  "engagements",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    
    type: engagementTypeEnum("type").default("other").notNull(),
    isExtracurricular: boolean("is_extracurricular").default(false).notNull(),
    
    title: varchar("title", { length: 255 }).notNull(), // ex : "Board Member", "Committee Chair", "Volunteer"

    organization: varchar("organization", { length: 255 }), // ex : "Non-Profit Org", "University Club", "Professional Association"

    role: varchar("role", { length: 150 }), // ex : "President", "Vice President", "Treasurer"

    startDate: timestamp("start_date", { mode: "date", withTimezone: true }),

    endDate: timestamp("end_date", { mode: "date", withTimezone: true }),

    isOngoing: boolean("is_ongoing").default(false).notNull(),

    description: text("description"),

    url: text("url"),

    createdAt: timestamp("created_at", { withTimezone: true, mode: "date", }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date", }).defaultNow().notNull(),
  },
  (table) => [
    index("engagements_user_id_idx").on(table.userId),
  ],
);

/* =========================================================
  AI CONVERSATIONS
========================================================= */

export const aiConversations = pgTable(
  "ai_conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, {onDelete: "cascade"}),
    spaceId: uuid("space_id").notNull().references(() => spaces.id, {onDelete: "cascade"}),
    content: varchar("content"),
    createdAt: timestamp("created_at", {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", {withTimezone: true}).defaultNow().notNull(),
  },

  (table) => ({
    userIdx: index("ai_conversations_user_idx").on(table.userId),
    spaceIdx: index("ai_conversations_space_idx").on(table.spaceId),
    userSpaceIdx: index("ai_conversations_user_space_idx").on(table.userId, table.spaceId),
  })
);


/* =========================================================
  AI GENERATIONS
========================================================= */

export const aiGenerations = pgTable(
  "ai_generations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, {onDelete: "cascade"}),
    spaceId: uuid("space_id").notNull().references(() => spaces.id, {onDelete: "cascade"}),
    /**
     * Nullable parceque beaucoup d'action I sont des generations autonomes.
     *
     * Cela s'avère utile par la suite lors de la mise en œuvre d'une IA conversationnelle.
     */
    conversationId: uuid("conversation_id").references(() => aiConversations.id, {onDelete: "cascade"}),
    /*
     *  Type doperation IA.
     *  Examples:improve| rewrite| correct| shorten| expand| suggest| analyze| generate
    */
    task: varchar("task", {length: 100}).notNull(),
    /*
     *  Référence polymorphe à l'objet concerné par la generation.
     *  Examples: targetType = "portfolio"|"resume"|"project"|profile"|"resource"
    */
    targetTitle: text("target_title"),
    targetType: varchar("target_type", {length: 100}),
    targetId: uuid("target_id"),
    /*
     Context controllé envoyé au LLM.
    */
    input: jsonb("input").$type<Record<string, any>>().notNull(),
    /*
      réponse structurée returnée par LLM.
    */
    output: jsonb("output").$type<Record<string, any>>().notNull(),
    /*
     LLM provider * Examples:openai, anthropic, google
    */
    provider: varchar("provider", {length: 200}).notNull(),
    /* Model exact utilisé pour la génération     */
    model: varchar("model", {length: 200}).notNull(),
    inputTokens: integer("input_tokens"),
    outputTokens: integer("output_tokens"),
    createdAt: timestamp("created_at", {withTimezone: true}).defaultNow().notNull(),
  },

  (table) => ({
    userIdx: index("ai_generations_user_idx").on(table.userId),
    spaceIdx: index("ai_generations_space_idx").on(table.spaceId),
    targetIdx: index("ai_generations_target_idx").on(table.targetType, table.targetId),
    conversationIdx: index("ai_generations_conversation_idx").on(table.conversationId),
    userSpaceIdx: index("ai_generations_user_space_idx").on(table.userId, table.spaceId),
  })
);

// ===================================================================
// Apply Docs : table pour stocker les documents de candidature 
// ===================================================================

export const applyDocs = pgTable("apply_docs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, {onDelete: "cascade"}),
  spaceId: uuid("space_id").notNull().references(() => spaces.id, {onDelete: "cascade"}),
  fileUrl: text("file_url").notNull(),
  extractedText: text("extracted_text"),

  // structuredJobContext est un champ JSONB qui stocke les informations extraites du document 
  // c'est un petit contexte structuré qui peut être utilisé pour générer des réponses plus pertinentes aux questions de l'utilisateur sur le document de candidature.
  
  structuredJobContext: jsonb("structured_job_context").$type<StructuredJobContext>(),

  // exemple de structure de job context 
  //   { "company": "Google", "position": "Software Engineer", "location": "Paris",
  //   "employmentType": "Full-time", "experienceLevel": "Mid-level", "skills": ["TypeScript", "React", "Node.js"],
  //   "requirements": ["L2 Génie logiciel","..."],
  //   "responsibilities": ["Déboggage", "..."],
  //   "keywords": ["scalable", "distributed systems"]
  // }
  
  createdAt: timestamp("created_at", {withTimezone: true}).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", {withTimezone: true}).defaultNow().notNull(),
});

// ===================================================================
// Applications : table pour suivre les candidatures 
// ==================================================================

export const applications = pgTable("applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, {onDelete: "cascade"}),
  spaceId: uuid("space_id").notNull().references(() => spaces.id, {onDelete: "cascade"}),
  company: text("company"),
  position: text("position"),
  status: applicationStatusEnum("status").notNull().default("draft"),
  applyDocId: uuid("apply_doc_id").references(() => applyDocs.id, {onDelete: "set null"}),
  tailoredResumeId: uuid("tailored_resume_id").references(() => documents.id, {onDelete: "set null"}),
  createdAt: timestamp("created_at", {withTimezone: true}).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", {withTimezone: true}).defaultNow().notNull(),
});



// ===================================================================
// Agreements: Représente une version d'un document / accord légal. 
// Exemple : Terms of Service - v1.0 | v1.1 | v2.0
// ===================================================================

export const agreements = pgTable(
  "agreements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    // Nature de l'accord
    type: agreementTypeEnum("type").notNull(),
    // Version juridique, exemple : "1.0", "1.1", "2026-08"
    version: text("version").notNull(),
    //Nom affiché à l'utilisateur
    title: text("title").notNull(),
    // URL vers le document légal correspondant à cette version.
    documentUrl: text("document_url"),
    // Hash du contenu juridique.
    // Permet d'identifier précisément le contenu  correspondant à cette version, exemple : SHA-256
    contentHash: text("content_hash"),
    // Date à partir de laquelle cette version devient applicable.
    effectiveAt: timestamp("effective_at", {withTimezone: true}).notNull(),
    //Date d'expiration éventuelle. Généralement NULL.
    expiresAt: timestamp("expires_at", {withTimezone: true}),
    // Indique si cette version est actuellement proposée aux utilisateurs.
    isActive: boolean("is_active").default(false).notNull(),
    createdAt: timestamp("created_at", {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", {withTimezone: true}).defaultNow().notNull(),
  },

  (table) => ({
    // Une seule version d'un même type. Exemple : terms_of_service + 1.0 → unique; terms_of_service + 1.1 → unique
    typeVersionUnique: uniqueIndex("agreements_type_version_unique").on(table.type, table.version),
    // Recherche des accords actifs.
    activeIdx: index("agreements_active_idx").on(table.isActive),
    // Recherche par type.
    typeIdx: index("agreements_type_idx").on(table.type),
    // Recherche des versions applicables.
    effectiveAtIdx: index("agreements_effective_at_idx").on(table.effectiveAt),
  }),
);

// ===================================================================
// User Agreements : Représente l'action d'un utilisateur vis-à-vis d'une version précise d'un accord.
// Exemple : User A → AI Data Processing v1.0 → accepted → 2026-08-29
// ===================================================================
export const userAgreements = pgTable(
  "user_agreements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, {onDelete: "cascade"}),
    agreementId: uuid("agreement_id").notNull().references(() => agreements.id, {onDelete: "restrict"}),
    // Copie de la version acceptée. Même si l'enregistrement agreements évolue, l'historique conserve explicitement la version acceptée.
    agreementVersion: text("agreement_version").notNull(),
    // Résultat de l'action utilisateur.
    status: agreementStatusEnum("status").notNull(),
    // Moment exact de l'acceptation.
    acceptedAt: timestamp("accepted_at", {withTimezone: true}),
    // Moment exact de la révocation.
    revokedAt: timestamp("revoked_at", {withTimezone: true}),
    // Adresse IP observée lors de l'action.
    ipAddress: inet("ip_address"),
    // User-Agent du navigateur / client
    userAgent: text("user_agent"),
    // Informations complémentaires non critiques.
    // On y stockera pas de données sensibles  ou de contenu de cookies.
    meta_data: jsonb("meta_data").$type<Record<string, any> >().default({}),
    createdAt: timestamp("created_at",{withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp("updated_at",{withTimezone: true}).defaultNow().notNull(),
  },

  (table) => ({
    // Recherche rapide des accords d'un utilisateur.
    userIdx: index("user_agreements_user_idx").on(table.userId),
    // Recherche des utilisateurs ayant accepté un accord.
    agreementIdx: index("user_agreements_agreement_idx").on(table.agreementId),
    // Utile pour vérifier rapidement l'état d'un accord donné pour un utilisateur.
    userAgreementIdx: index("user_agreements_user_agreement_idx").on(table.userId, table.agreementId),
    // Recherche historique par version.
    versionIdx: index("user_agreements_version_idx").on(table.agreementVersion),
    // Recherche par statut
    statusIdx: index("user_agreements_status_idx").on(table.status),
  }),
);


// ===================================================================
// Resume PDFs : fichier PDF texte généré pour un CV, stocké en base.
// Le jeton (token) donne le lien public partagé aux recruteurs.
// ===================================================================

export const resumePdfs = pgTable(
  "resume_pdfs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    documentId: uuid("document_id").notNull().unique().references(() => documents.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type").notNull().default("application/pdf"),
    pageCount: integer("page_count").notNull().default(1),
    sizeBytes: integer("size_bytes").notNull().default(0),
    viewsCount: integer("views_count").notNull().default(0),
    content: bytea("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("resume_pdfs_user_idx").on(table.userId),
    index("resume_pdfs_token_idx").on(table.token),
  ],
);

// ===================================================================
// Resume PDF Views : chaque consultation d'un lien PDF par un recruteur.
// ===================================================================

export const resumePdfViews = pgTable(
  "resume_pdf_views",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    pdfId: uuid("pdf_id").notNull().references(() => resumePdfs.id, { onDelete: "cascade" }),
    ipAddress: inet("ip_address"),
    userAgent: text("user_agent"),
    referer: text("referer"),
    viewedAt: timestamp("viewed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("resume_pdf_views_pdf_idx").on(table.pdfId),
    index("resume_pdf_views_viewed_idx").on(table.viewedAt),
  ],
);

// ===================================================================
// Contact Messages : messages reçus depuis le formulaire de contact.
// ===================================================================

export const contactMessageStatusEnum = pgEnum("contact_message_status", ["new", "read", "replied", "archived", "spam"]);

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    subject: text("subject").notNull(),
    message: text("message").notNull(),
    status: contactMessageStatusEnum("status").notNull().default("new"),
    // Utilisateur connecté au moment de l'envoi, si disponible.
    userId: uuid("user_id").references(() => users.id, {onDelete: "set null"}),
    ipAddress: inet("ip_address"),
    userAgent: text("user_agent"),
    // Date d'envoi de l'email de notification (NULL si non envoyé).
    emailSentAt: timestamp("email_sent_at", {withTimezone: true}),
    createdAt: timestamp("created_at", {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", {withTimezone: true}).defaultNow().notNull(),
  },
  (table) => ({
    statusIdx: index("contact_messages_status_idx").on(table.status),
    createdIdx: index("contact_messages_created_at_idx").on(table.createdAt),
    userIdx: index("contact_messages_user_idx").on(table.userId),
  }),
);


// ===================================================================
// RELATIONS : définition des relations entre les différentes entités
// ===================================================================

export const usersRelations = relations(users, ({ one, many }) => ({
  sessions:    many(sessions),
  spaces:      many(spaces),
  profil:      one(profils),
  documents:   many(documents),
  projects:    many(projects),
  experiences: many(experiences),
  educations:  many(educations),
  skills:      many(skills),
  interests:   many(interests),
  languages:   many(languages),
  awards:      many(awards),
  avatar:      one(avatar, { fields: [users.avatarId], references: [avatar.id] }),
  aiConversations:  many(aiConversations),
  aiGenerations:    many(aiGenerations),
  applications:     many(applications),
  applyDocs:        many(applyDocs),
  userAgreements:   many(userAgreements),
  publications:     many(publications),
  engagements:       many(engagements),
  references:       many(references),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {fields: [sessions.userId], references: [users.id] }),
}));

export const spacesRelations = relations(spaces, ({ one, many }) => ({
  user:       one(users, {fields: [spaces.user_id], references: [users.id]}),
  documents:  many(documents),
  profils:    many(profils),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  user:     one(users,      { fields: [documents.user_id],     references: [users.id] }),
  space:    one(spaces, {fields: [documents.space_id], references:[spaces.id]}),
  template: one(templates,  { fields: [documents.template_id], references: [templates.id] }),
  profil:   one(profils,  { fields: [documents.profil_Id],     references: [profils.id] }), // un document peut référencer un profil pour afficher les infos publiques de l'utilisateur (ex: nom, photo) même si le profil est supprimé on ne veut pas supprimer le document, d'où onDelete: 'set null'
  theme:    one(themes,     { fields: [documents.theme_id],    references: [themes.id] }),
  structure:    one(documentStructures,     { fields: [documents.structureId],    references: [documentStructures.id] }),
  documentEvents: many(documentEvents), // relation pour récupérer les événements liés à un document (vues, téléchargements, etc.)
}));

export const documentEventsRelations = relations(documentEvents, ({ one }) => ({
  document: one(documents, { fields: [documentEvents.document_id], references: [documents.id] }),
}));

export const documentSessionsRelations = relations(documentSessions, ({ one }) => ({
  document: one(documents, { fields: [documentSessions.document_id], references: [documents.id] }),
}));

export const documentAnalyticsRelations = relations(documentAnalytics, ({ one }) => ({
  document: one(documents, { fields: [documentAnalytics.document_id], references: [documents.id] }),
  user: one(users, { fields: [documentAnalytics.user_id], references: [users.id] }),
  space: one(spaces, { fields: [documentAnalytics.space_id], references: [spaces.id] }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user:     one(users,      { fields: [projects.user_id],     references: [users.id] }),
  projects_assets: many(projects_assets),
}));

export const profilsRelations = relations(profils, ({ one }) => ({
  user:     one(users, { fields: [profils.user_id], references: [users.id] }),
  space:    one(spaces, {fields: [profils.space_id], references:[spaces.id]}),
  avatar:   one(avatar, { fields: [profils.avatarId], references: [avatar.id] }),
}));

export const experiencesRelations = relations(experiences, ({ one }) => ({
  user: one(users, {fields: [experiences.user_id], references: [users.id],}),
}));

export const educationsRelations = relations(educations, ({ one }) => ({
  user: one(users, {fields: [educations.user_id], references: [users.id],}),
}));

export const skillsRelations = relations(skills, ({ one }) => ({
  user: one(users, {fields: [skills.user_id], references: [users.id],}),
}));

export const interestsRelations = relations(interests, ({ one }) => ({
  user: one(users, {fields: [interests.user_id], references: [users.id],}),
}));

export const languagesRelations = relations(languages, ({ one }) => ({
  user: one(users, {fields: [languages.user_id], references: [users.id],}),
}));

export const awardsRelations = relations(awards, ({ one }) => ({
  user: one(users, {fields: [awards.user_id], references: [users.id],}),
}));

export const projects_assetsRelations = relations(projects_assets, ({ one }) => ({
  project: one(projects, {fields: [projects_assets.user_id], references: [projects.id],}),
}));

export const avatarRelations = relations(avatar, ({ one }) => ({
  user:   one(users, {fields: [avatar.user_id], references: [users.id]}),
  profil: one(profils, {fields: [avatar.user_id], references: [profils.user_id],}),
}));

export const aiConversationsRelations = relations(aiConversations, ({ one, many }) => ({
  user:   one(users, {fields: [aiConversations.userId], references: [users.id] }),
  space:  one(spaces, {fields: [aiConversations.spaceId], references: [spaces.id] }),
  generations: many(aiGenerations),
}));

export const aiGenerationsRelations = relations(aiGenerations, ({ one }) => ({
  user:   one(users, {fields: [aiGenerations.userId], references: [users.id] }),
  space:  one(spaces, {fields: [aiGenerations.spaceId], references: [spaces.id] }),
  conversation: one(aiConversations, {fields: [aiGenerations.conversationId], references: [aiConversations.id] }),
}));

export const applyDocsRelations = relations(applyDocs, ({ one }) => ({
  user:   one(users, {fields:[applyDocs.userId], references:[users.id]}),
  space:  one(spaces, {fields:[applyDocs.spaceId], references:[spaces.id]})
}));

export const applicationsRelations= relations(applications, ({ one }) => ({
  user:   one( users, {fields:[applications.userId], references:[users.id]}),
  space:  one( spaces, {fields:[applications.spaceId], references:[spaces.id]}),
  applyDoc:   one( applyDocs, {fields:[applications.applyDocId], references:[applyDocs.id]}),
  tailoredResume: one( documents, {fields:[applications.tailoredResumeId], references:[documents.id]})
}));

export const userAgreementsRelations = relations(userAgreements, ({ one }) => ({
  user:       one(users, {fields: [userAgreements.userId], references: [users.id]}),
  agreement:  one(agreements, {fields: [userAgreements.agreementId], references: [agreements.id]}),
}));

export const publicationsRelations = relations(publications, ({ one }) => ({
  user: one(users, { fields: [publications.userId], references: [users.id], }),
}));

export const engagementsRelations  = relations(engagements, ({ one }) => ({
  user: one(users, { fields: [engagements.userId], references: [users.id], }),
}));

export const referencesRelations  = relations(references, ({ one }) => ({
  user: one(users, { fields: [references.user_id], references: [users.id], }),
}));