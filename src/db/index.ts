import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import * as dotenv from 'dotenv';

// Charger les variables d'environnement depuis .env.local
dotenv.config({ path: '.env.local' })

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be set')
};

// Créer une connexion globale (singleton)
const globalForDb = globalThis as unknown as {
  connection: postgres.Sql | undefined
};

// Réutiliser la connexion existante ou en créer une nouvelle
const connection = globalForDb.connection ?? postgres(process.env.DATABASE_URL);

if (process.env.NODE_ENV !== 'production') {
  globalForDb.connection = connection
};

const queryClient = postgres(process.env.DATABASE_URL);
//instance Drizzle unique DB postgres-js pour se connecter à la base de données en utilisant l'URL fournie dans les variables d'environnement. 
// Cette instance est ensuite utilisée pour créer une instance de Drizzle ORM, qui est exportée pour être utilisée dans le reste de l'application.
export const db = drizzle(queryClient, { schema });

// Export du type pour TypeScript
export type Database = typeof db