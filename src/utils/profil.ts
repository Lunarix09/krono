"use server"

import { db } from '@/db'
import { profils, spaces } from '@/db/schema'
import { eq, asc, desc, and } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { requireKronoUserRole } from './auths/auth'

export interface ProfilData {
  is_main?: boolean,
  first_name: string,
  last_name: string,
  headline: string,
  level?: "junior"| "intermediate" | "senior" | "expert",
  bio:          string,
  email?:     string,
  phone?:        string,
  location?:     string,
  website?:      string,
  avatarId?:   string,
  social_links: {
    linkedin?: string,
    github?:   string,
    twitter?:  string,
    facebook?: string,
    instagram?: string,
  }
  availability?:string
}

export async function getProfilById(spaceId:string, id?:string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [sp] = await db
  .select({id: spaces.id})
  .from(spaces)
  .where(
    and(
      eq(spaces.id, spaceId),
      eq(spaces.user_id, user.id)
    )
  )
  .limit(1);   

  if (!sp.id) {
    throw new Error("Accès refusé!\n Cet espace ne vous appartient pas.");
  }
  
  try {
    if (!id) {
      const profiles = await db
      .select()
      .from(profils)
      .where(
        and(
          eq(profils.user_id, user.id),
          eq(profils.space_id, sp.id)
        )
      )
      .orderBy(desc(profils.updated_at));

      if (profiles && Array.isArray(profiles) && profiles.length > 0) return {data: profiles};
      else return {data: []};

    } else {
      const [profile] = await db
      .select()
      .from(profils)
      .where(
        and(
          eq(profils.user_id, user.id),
          eq(profils.space_id, sp.id),
          eq(profils.id, id)
        )
      )
      .limit(1);

      if (!profile) {
        throw new Error("Accès refusé!\n Ce profil ne vous appartient pas.");
      }

      return {data: profile};
    }
  } catch (error) {
    console.error('Error fetching profile:', error);
    throw new Error('Failed to fetch profile');
  }
}

export async function createProfilById(
  space_id:string,
  profil_data: ProfilData
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [sp] = await db
  .select({id: spaces.id})
  .from(spaces)
  .where(
    and(
      eq(spaces.id, space_id),
      eq(spaces.user_id, user.id)
    )
  )
  .limit(1);   

  if (!sp.id) {
    throw new Error("Accès refusé!\n Cette espace ne vous appartient pas.");
  }

  try {
    const newProfile = await db.insert(profils)
    .values({
      user_id: user.id,
      space_id: sp.id,
      is_main: profil_data.is_main || false,
      first_name: profil_data.first_name || undefined,
      last_name: profil_data.last_name || undefined,
      headline: profil_data.headline || undefined,
      level: profil_data.level || undefined,
      bio: profil_data.bio || undefined,
      email: profil_data.email || undefined,
      location: profil_data.location || undefined,
      website: profil_data.website || undefined,
      phone: profil_data.phone || undefined,
      avatarId: profil_data.avatarId || undefined,
      social_links: profil_data.social_links || {},
      availability: profil_data.availability || undefined,
    })
    .returning();

    return {data: newProfile[0].id};

  } catch (error) {
    console.error('Error creating profile:', error);
    throw new Error('Failed to create profile');
  }
}

export async function updateProfilById(
  profil_id:string,
  profil_data: Partial <ProfilData>
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }
  
  const [pf] = await db
  .select()
  .from(profils)
  .where(
    and(
      eq(profils.id, profil_id),
      eq(profils.user_id, user.id)
    )
  )
  .limit(1); 
     
  if (!pf.id) {
    throw new Error("Accès refusé!\n Ce profil ne vous appartient pas.");
  }

  try {
    const updatedProfile = await db.update(profils)
      .set({
        is_main: profil_data.is_main || pf.is_main,
        first_name: profil_data.first_name || pf.first_name,
        last_name: profil_data.last_name || pf.last_name,
        headline: profil_data.headline || pf.headline,
        level: profil_data.level || pf.level,
        bio: profil_data.bio || pf.bio,
        email: profil_data.email || pf.email,
        location: profil_data.location || pf.location,
        website: profil_data.website || pf.website,
        phone: profil_data.phone || pf.phone,
        avatarId: profil_data.avatarId || pf.avatarId,
        social_links: profil_data.social_links || pf.social_links || {},
        availability: profil_data.availability || pf.availability,
        updated_at: new Date()
      })
      .where(
        and(
          eq(profils.id, pf.id),
          eq(profils.user_id, user.id)
        )
      )
      .returning();

    return {data: updatedProfile[0].id};

  } catch (error) {
    console.error('Error updating profile:', error);
    throw new Error('Failed to update profile');
  }
}

export async function duplicateProfilById(
  space_id:string,
  profil_id:string,
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [sp] = await db
  .select({id: spaces.id})
  .from(spaces)
  .where(
    and(
      eq(spaces.id, space_id),
      eq(spaces.user_id, user.id)
    )
  )
  .limit(1); 

  if (!sp.id) {
    throw new Error("Accès refusé!\n Cette espace ne vous appartient pas.");
  }

  const [pf] = await db
  .select()
  .from(profils)
  .where(
    and(
      eq(profils.id, profil_id),
      eq(profils.user_id, user.id),
      eq(profils.space_id, sp.id),
    )
  )
  .limit(1); 
     
  if (!pf.id) {
    throw new Error("Accès refusé!\n Ce profil ne vous appartient pas.");
  }

  try {
    const updatedProfile = await db
    .insert(profils)
    .values({
      user_id: user.id,
      space_id: sp.id,
      is_main: false,
      first_name: pf.first_name || undefined,
      last_name: pf.last_name || undefined,
      headline: pf.headline || undefined,
      level: pf.level || "junior",
      bio: pf.bio || undefined,
      email: pf.email || undefined,
      location: pf.location || undefined,
      website: pf.website || undefined,
      phone: pf.phone || undefined,
      avatarId: pf.avatarId || undefined,
      social_links: pf.social_links || {},
      availability: pf.availability || undefined
    })
    .returning();

    return {data: updatedProfile[0]};

  } catch (error) {
    console.error('Error updating profile:', error);
    throw new Error('Failed to update profile');
  }
}

export async function deleteProfilById(profil_id:string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [pf] = await db
  .select({id: profils.id})
  .from(profils)
  .where(
    and(
      eq(profils.id, profil_id),
      eq(profils.user_id, user.id)
    )
  )
  .limit(1); 
     
  if (!pf.id) {
    throw new Error("Accès refusé!\n Ce profil ne vous appartient pas.");
  }
  
  try {
    await db.delete(profils).where(
      and(
        eq(profils.id, pf.id),
        eq(profils.user_id, user.id)
      )
    );
    return { success: true }

  } catch (error) {
    console.error('Error deleting profile:', error);
    throw new Error("Erreur lors de la suppression du profil");
  }
}