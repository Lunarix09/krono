"use server"
import { db } from "@/db";
import { languages } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";
import { NextResponse } from "next/server";

// Récupère toutes les langues d'un utilisateur, triées par ordre d'affichage
export async function getLanguagesByUserId(ids?:string[]) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();

  if (error || !user || !session) {
    throw new Error(error);
  }
  
  try{
    if (!ids) {
      const awardsList = await db
      .select()
      .from(languages)
      .where(
        eq(languages.user_id, user.id)
      )
      .orderBy(desc(languages.updated_at));
      
      return { data: awardsList }
      
    } else {
      const reps = [];
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const [lg] = await db
        .select()
        .from(languages)
        .where(
          and(
            eq(languages.user_id, user.id),
            eq(languages.id, id)
          )
        ).limit(1);

        if (lg) reps.push(lg);
      }

      return { data: reps}
    }
    
  } catch (error) {
    console.error('Error fetching languages:', error);
    throw new Error('Failed to fetch languages');
  }
}

// Crée une langue
export async function createLanguageByUserId(
  data: {
    name: string;
    level: string;
  }[]
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  try {
    const result = await Promise.all(
      data.map(async (lang) => {
        const [lg] = await db
        .insert(languages)
        .values({
          user_id: user.id,
          name: lang.name,
          level: lang.level,
        }).returning({id: languages.id});

        return lg.id;
      }
    ));

    return {data: result};

  } catch (error) {
    console.error('Error creating language:', error);
    throw new Error('Failed to create language');
  }
  
}

// Met à jour une langue
export async function updateLanguageById(
  id: string,
  data: {
    name: string;
    level: string;
  }
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [lang] = await db
  .select({id: languages.id})
  .from(languages)
  .where(
    and(
      eq(languages.id, id),
      eq(languages.user_id, user.id)
    )
  )
  .limit(1); 
     
  if (!lang.id) {
    throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
  }

  try {
    const [result] = await db
    .update(languages)
    .set({
      name: data.name,
      level: data.level,
      updated_at: new Date(),
    })
    .where(
      and(
        eq(languages.id, lang.id),
        eq(languages.user_id, user.id)
      )
    )
    .returning();

    return {data: result.id};

  } catch (error) {
    console.error('Error updating language:', error);
    throw new Error('Failed to update language');
  }
  
}

// Supprime une langue
export async function deleteLanguageById(id: string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [lang] = await db
  .select({id: languages.id})
  .from(languages)
  .where(
    and(
      eq(languages.id, id),
      eq(languages.user_id, user.id)
    )
  )
  .limit(1); 
     
  if (!lang.id) {
    throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
  }

  try {
    await db
    .delete(languages)
    .where(eq(languages.id, lang.id))
    .returning();

    return {success: true};

  } catch (error) {
    console.error('Error deleting language:', error);
    throw new Error('Failed to delete language');
  }  
}