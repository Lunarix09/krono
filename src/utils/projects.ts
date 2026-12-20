"use server"

import { db } from '@/db'
import { projects, projects_assets, spaces } from '@/db/schema'
import { eq, asc, desc, and, ilike } from 'drizzle-orm'
import { NextResponse } from 'next/server';
import { requireKronoUserRole } from './auths/auth';

export interface projectData {
  title: string,
  description: string,
  coverImageId?: string,
  link: string,
  skills: string[],
  period: string,
  start_date?:Date,
  end_date?:Date,
  galleryImagesId?: string[],
  participants: string[],
  docsSupId?: string[],
}

export async function getProjectsById(ids?:string[]) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  try {  

    if (!ids || !Array.isArray(ids)) {
      const resp = await db
      .select()
      .from(projects)
      .where(
        eq(projects.user_id, user.id)
      )
      .orderBy(desc(projects.updated_at))
      
      if (resp && Array.isArray(resp) && resp.length > 0) return {data: resp};
      else return {data: []};

    } else {
      if (ids.length === 0) return {data: []};

      const repPjts = [];
      const normalizedIds = ids.flat(Infinity).filter((id): id is string => typeof id === "string");
      
      for (const pjtId of normalizedIds) {
        const pjt = await db
        .select()
        .from(projects)
        .where(
          and(
            eq(projects.user_id, user.id),
            eq(projects.id, pjtId)
          )
        ).limit(1);
        if (pjt[0] && pjt[0].user_id === user.id) repPjts.push(pjt[0]);
      }
      return {data: repPjts || []};
      
    }
  } catch (error) {
    console.error("Error fetching project :", error);
    throw new Error("Failed to fetch project ");
  }
}

export async function createProjectsById(
  meta_data: projectData,
  space_id?:string
) {
  const { user, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user) {
    throw new Error(error);
  }

  try {
    const newProject = await db.insert(projects)
    .values({
      user_id: user.id,
      title: meta_data.title || undefined,
      description: meta_data.description || undefined,
      coverImageId: meta_data.coverImageId || undefined,
      link: meta_data.link || undefined,
      skills: meta_data.skills || undefined,
      period: meta_data.period || undefined,
      start_date: meta_data.start_date || undefined,
      end_date: meta_data.end_date || undefined,
      galleryImagesId: meta_data.galleryImagesId || undefined,
      participants: meta_data.participants || undefined,
      docsSupId: meta_data.docsSupId || undefined,
    })
    .returning();

    if (space_id) {   
      const [space] = await db
      .select({id: spaces.id, meta_data: spaces.meta_data})
      .from(spaces)
      .where(
        and(
          eq(spaces.user_id, user.id),
          eq(spaces.id, space_id)
        )
      )
      .limit(1); 
      
      if (space.id) {
        await db
        .update(spaces)
        .set({ 
          meta_data: {
            ...(space.meta_data ?? {}),
            projects: Array.from(
              new Set([
                newProject[0].id,
                ...(Array.isArray(space.meta_data?.projects) ? space.meta_data.projects : []),
              ])
            )
          },
          updated_at: new Date() 
        })
        .where(
          and(
            eq(spaces.id, space.id),
            eq(spaces.user_id, user.id)
          )
        );
      }
    }

    return {data: newProject[0].id}

  } catch (error) {
    console.error('Error creating project:', error);
    throw new Error("Failed to create project");
  }
}

export async function updateProjectById(projectId: string, meta_data: Partial<projectData>) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [pjt] = await db
  .select()
  .from(projects)
  .where(
    and(
      eq(projects.id, projectId),
      eq(projects.user_id, user.id)
    )
  )
  .limit(1); 
     
  if (!pjt.id) {
    throw new Error("Accès refusé!\n Cet projet ne vous appartient pas.");
  }

  try {
    const updatedProject = await db.update(projects)
    .set({ 
      title: meta_data.title || pjt.title,
      description: meta_data.description || pjt.description,
      coverImageId: meta_data.coverImageId || pjt.coverImageId,
      link: meta_data.link || pjt.link,
      skills: meta_data.skills || pjt.skills,
      period: meta_data.period || pjt.period,
      start_date: meta_data.start_date || pjt.start_date,
      end_date: meta_data.end_date || pjt.end_date,
      galleryImagesId: meta_data.galleryImagesId || pjt.galleryImagesId,
      participants: meta_data.participants || pjt.participants,
      docsSupId: meta_data.docsSupId || pjt.docsSupId, 
      updated_at: new Date(),
    })
    .where(
      and(
        eq(projects.id, pjt.id), 
        eq(projects.user_id, user.id)
      )
    )
    .returning();

    return {data: updatedProject[0].id};

  } catch (error) {
    console.error('Error updating project:', error);
    // throw new Error('Failed to update project');
    throw new Error("Failed to update project");
  }
}

export async function deleteProjectById(projectId: string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }
  
  const [pjt] = await db
  .select({
    id: projects.id, 
    coverImageId: projects.coverImageId, 
    docsSupId: projects.docsSupId, 
    galleryImagesId: projects.galleryImagesId
  })
  .from(projects)
  .where(
    and(
      eq(projects.id, projectId),
      eq(projects.user_id, user.id)
    )
  )
  .limit(1); 
     
  if (!pjt.id) {
    throw new Error("Accès refusé!\n Cet projet ne vous appartient pas.");
  }

  try {
    
    // Normaliser les IDs d'assets en un tableau plat de strings
    const collect = (v: string | string[] | null | undefined) => {
      if (!v) return [] as string[];
      if (Array.isArray(v)) return v.filter(Boolean).map(String);
      return [String(v)];
    };

    let assetIds = [
      ...collect(pjt.coverImageId),
      ...collect(pjt.docsSupId),
      ...collect(pjt.galleryImagesId)
    ];
    // dédupliquer et retirer valeurs vides
    assetIds = Array.from(new Set(assetIds)).filter(Boolean);

    await Promise.all(
      assetIds.map((assetId) =>
        db.delete(projects_assets).where(
          and(
            eq(projects_assets.user_id, user.id),
            eq(projects_assets.id, assetId)
          )
        )
      )
    );
    
    await db.delete(projects).where(
      and(
        eq(projects.id, pjt.id), 
        eq(projects.user_id, user.id)
      )
    );

    return {success: true};

  } catch (error) {
    console.error('Error deleting project:', error);
    throw new Error("Failed to delete project");
  }
}