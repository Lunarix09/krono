"use server";

import { db } from "@/db";
import { avatar, spaces, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";

export interface AvatarData {
  image_url: string;
  role?: string;
  order?: number;
}

export async function getAvatarsByUserId(id: string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [u] = await db
  .select()
  .from(users)
  .where(eq(users.id, user.id))
  .limit(1);

  if (!u) {
    throw new Error("Utilisateur introuvable.");
  }

  try {
    const [resp] = await db
      .select()
      .from(avatar)
      .where(
        and(
          eq(avatar.id, id),
          eq(avatar.user_id, u.id)
        )
      )
      .orderBy(desc(avatar.created_at));
    
      return {data: resp ?? null}
      
  } catch (error) {
    console.error("Error fetching avatars for user:", error);
    throw new Error("Failed to fetch avatars");
  }
}

export async function createAvatarById(data: AvatarData, space_id?:string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [u] = await db
  .select()
  .from(users)
  .where(eq(users.id, user.id))
  .limit(1);

  if (!u) {
    throw new Error("Utilisateur introuvable.");
  }
  
  if (space_id) {   
    const [space] = await db
    .select({id: spaces.id})
    .from(spaces)
    .where(
      and(
        eq(spaces.user_id, user.id),
        eq(spaces.id, space_id)
      )
    )
    .limit(1); 
    
    if (!space.id) {
      throw new Error ("Accès refusé!\n Cet espace ne vous appartient pas.")
    }
  }
  
  try {
    const result = await db
      .insert(avatar)
      .values({
        user_id: user.id,
        space_id:space_id,
        image_url: data.image_url,
        role: data.role || undefined,
        order: data.order ?? undefined,
      })
      .returning();

    return {data: result[0].id} 

  } catch (error) {
    console.error("Error creating avatar for user:", error);
    throw new Error("Failed to create avatar");
  }
}

export async function updateAvatarById(
  id: string,
  data: Partial<AvatarData>,
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [u] = await db
  .select()
  .from(users)
  .where(eq(users.id, user.id))
  .limit(1);

  if (!u) {
    throw new Error("Utilisateur introuvable.");
  }

  const [avt] = await db
  .select({id: avatar.id})
  .from(avatar)
  .where(
    and(
      eq(avatar.user_id, user.id),
      eq(avatar.id, id)
    )
  )
  .limit(1); 
    
  if (!avt.id) {
    throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
  }

  try {
    const [result] = await db
    .update(avatar)
    .set({
      image_url: data.image_url || undefined,
      role: data.role || undefined,
      order: data.order ?? undefined,
      updated_at: new Date(),
    })
    .where(
      and(
        eq(avatar.id, id), 
        eq(avatar.user_id, u.id)
      )
    )
    .returning({id: avatar.id});

    return {data: result.id};

  } catch (error) {
    console.error("Error updating avatar:", error);
    throw new Error("Failed to update avatar");
  }
}

export async function deleteAvatarByUserId(id: string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [avt] = await db
    .select({id: avatar.id})
    .from(avatar)
    .where(
      and(
        eq(avatar.user_id, user.id),
        eq(avatar.id, id)
      )
    )
    .limit(1); 
    
  if (!avt.id) {
    throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
  }

  try {
    await db
      .delete(avatar)
      .where(
        and(
          eq(avatar.id, id), 
          eq(avatar.user_id, user.id)
        )
      );
      
      return { success: true };
    
  } catch (error) {
    console.error("Error deleting avatar:", error);
    throw new Error("Failed to delete avatar");
  }
}
