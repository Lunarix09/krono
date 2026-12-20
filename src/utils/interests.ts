"use server"

import { db } from "@/db";
import { interests, spaces } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";
import { NextResponse } from "next/server";

export interface InterestData {
  meta_data: [];
}

// Récupère tous les intérêts d'un utilisateur, triés par ordre
export async function getInterestsById(ids?:string[]) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }
  
  try {
    if (!ids) {
      const int = await db
      .select()
      .from(interests)
      .where(eq(interests.user_id, user.id))
      .orderBy(desc(interests.updated_at));
      
      if (int && Array.isArray(int) && int.length > 0) return {data: int};
      else return {data: []};

    } else {
      const reps = [];
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const [int] = await db
        .select()
        .from(interests)
        .where(
          and(
            eq(interests.user_id, user.id),
            eq(interests.id, id)
          )
        ).limit(1);
        if (int && int.user_id === user.id) reps.push(int);
      }
      
      return {data: reps}
    }
  } catch (error) {
    console.error('Error fetching interests:', error);
    throw new Error("Failed to fetch interests");
  }
}

// Crée un intérêt
export async function createInterestById(
  data: InterestData
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }
  
  try {
    const result = await db
    .insert(interests)
    .values({ 
      user_id: user.id, 
      meta_data: data.meta_data || undefined, 
    })
    .returning();

    return {data: result[0].id}

  } catch (error) {
    console.error('Error updating interest:', error);
    throw new Error('Failed to update interest');
  }
  
}

// Met à jour un intérêt
export async function updateInterestById(
  id: string,
  data: InterestData
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }
  
  try {
    const result = await db
    .update(interests)
    .set({
      meta_data: data.meta_data || undefined,
      updated_at: new Date(),
    })
    .where(
      and(
        eq(interests.id, id),
        eq(interests.user_id, user.id)
      )
     )
    .returning();

    if (!result[0]) {
      throw new Error("Accès refusé!\n Cet intérêt ne vous appartient pas.");
    }

    return {data: result[0].id};
    
  } catch (error) {
    console.error('Error updating experience:', error);
    throw new Error('Failed to update experience');
  }
  
}

// Supprime un intérêt
export async function deleteInterestById(id: string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [int] = await db
  .select({id: interests.id})
  .from(interests)
  .where(
    and(
      eq(interests.user_id, user.id),
      eq(interests.id, id)
    )
  )
  .limit(1);

  if (!int.id) {
    throw new Error("Accès refusé!\n Cet intérêt ne vous appartient pas.");
  }

  try {
    await db
    .delete(interests)
    .where(
      and(
        eq(interests.id, int.id),
        eq(interests.user_id, user.id)
      )
     )
    .returning();

  } catch (error) {
    console.error('Error updating experience:', error);
    throw new Error('Failed to update experience');
  }
  
}
