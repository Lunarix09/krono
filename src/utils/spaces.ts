"use server"

import { db } from '@/db'
import { spaces } from '@/db/schema'
import { eq, asc, desc, and, ilike } from 'drizzle-orm'
import { NextResponse } from 'next/server';
import { requireKronoUserRole } from './auths/auth';

export interface spacesData {
  name: string,
  goal?: string,
  occupation?:string,
  domains?:string[],
  profil_id?:    string,
  resume_id?:    string,
  portfolio_id?: string,
  meta_data?: {},
}

export async function getSpacesById(id?:string, keyWords?:string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }
  
  try {
    if (!id) {
      const spacesList = await db
      .select()
      .from(spaces)
      .where(
        and(
          eq(spaces.user_id, user.id),
        )
      )
      .orderBy(desc(spaces.created_at));

      return {data: spacesList}

    } else{
      const [sp] = await db
      .select()
      .from(spaces)
      .where(
        and(
          eq(spaces.id, id),
          eq(spaces.user_id, user.id),
          keyWords ? ilike(spaces.name, `%${keyWords}%`) : undefined
        )
      )
      .limit(1);     
       
      if (!sp.id) {
        throw new Error("Accès refusé!\n Cet espace ne vous appartient pas.");
      }

      await db
      .update(spaces)
      .set({
        last_opening: new Date(),
      })
      .where(
        and(
          eq(spaces.id, sp.id),
          eq(spaces.user_id, user.id)
        )
      )
      
      return {data: sp}
    }
  } catch (error) {
    console.error('Error fetching spaces:', error);
    throw new Error('Failed to fetch spaces');
  }
}

export async function createSpaceByUserId(
  data: spacesData
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }
  
  try {
    const newSpace = await db.insert(spaces)
    .values({
      user_id: user.id,
      profil_id: data.profil_id || undefined,
      portfolio_id: data.portfolio_id || undefined,
      resume_id: data.resume_id || undefined,
      name: data.name || "",
      goal: data.goal || undefined,
      occupation: data.occupation || undefined,
      domains: data.domains || undefined,
      meta_data: data.meta_data || undefined,      
    })
    .returning();

    return {data: newSpace[0].id}

  } catch (error) {
    console.error('Error creating project:', error);
    // throw new Error('Failed to create project');
    throw new Error('Failed to create project');
  }
}

export async function updateSpaceById(
  spaceId: string, 
  data: Partial<spacesData>
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [sp] = await db
  .select()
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
    const updatedSpace = await db.update(spaces)
    .set({ 
      profil_id: data.profil_id || sp.portfolio_id,
      portfolio_id: data.portfolio_id || sp.portfolio_id,
      resume_id: data.resume_id || sp.resume_id,
      name: data.name || sp.name,
      goal: data.goal || sp.goal,
      occupation: data.occupation || sp.occupation,
      domains: data.domains || sp.domains,
      meta_data: data.meta_data || sp.meta_data,
      updated_at: new Date(),
     })
    .where(
      and(
        eq(spaces.id, sp.id), 
        eq(spaces.user_id, user.id)
      )
     )
    .returning();

    return {data: updatedSpace[0].id};

  } catch (error) {
    console.error('Error updating space:', error);
    // throw new Error('Failed to update space');
    throw new Error('Failed to update space');
  }
}

export async function deleteSpaceById(space_Id: string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [sp] = await db
  .select({id: spaces.id})
  .from(spaces)
  .where(
    and(
      eq(spaces.id, space_Id),
      eq(spaces.user_id, user.id)
    )
  )
  .limit(1);   

  if (!sp.id) {
    throw new Error("Accès refusé!\n Cette espace ne vous appartient pas.");
  }

  try {
    await db.delete(spaces).where(
      and(
        eq(spaces.id, sp.id), 
        eq(spaces.user_id, user.id)
      )
    );

    return {success: true}

  } catch (error) {
    console.error('Error deleting project:', error);
    throw new Error('Failed to delete project');
  }
}