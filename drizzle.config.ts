import 'dotenv/config';
import * as dotenv from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// Charger les variables d'environnement depuis .env.local
dotenv.config({ path: '.env.local' })

export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
