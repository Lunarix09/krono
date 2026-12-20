"use server";

import { db } from "@/db";
import { projects_assets, projects, spaces } from "@/db/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";
import { NextResponse } from "next/server";

export interface ProjectAssetData {
  asset_url: string;
  type: string;
  role?: string;
  order?: number;
}

export async function getProjectAssetsById(
  ids?: string[],
) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  try {    
    if (!ids || !Array.isArray(ids)) {
      const assets = await db
      .select()
      .from(projects_assets)
      .where(
        eq(projects_assets.user_id, user.id)
      )
      .orderBy(asc(projects_assets.updated_at));

      if (assets && Array.isArray(assets) && assets.length > 0) return {data: assets};  
      else return {data: []};

    }else {
      if (ids.length === 0) return {data: []};

      const repA = [];
      const normalizedIds = ids.flat(Infinity).filter((id): id is string => typeof id === "string");
      
      for (const aId of normalizedIds) {
        const a = await db
        .select()
        .from(projects_assets)
        .where(
          and(
            eq(projects_assets.user_id, user.id),
            eq(projects_assets.id, aId)
          )
        ).limit(1);
        if (a[0] && a[0].user_id === user.id) repA.push(a[0]);
      }
      return {data: repA || []};
    }
    
  } catch (error) {
    console.error("Error fetching project assets:", error);
    throw new Error("Failed to fetch project assets");
  }
}

export async function createProjectAssetById(
     data: ProjectAssetData,
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
     
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const [result] = await db
          .insert(projects_assets)
          .values({
               user_id: user.id,
               asset_url: data.asset_url,
               type: data.type,
               role: data.role || undefined,
               order: data.order ?? 0,
          })
          .returning();

          return {data: result.id};

     } catch (error) {
          console.error("Error creating project asset:", error);
          throw new Error("Failed to create project asset");
     }
}

export async function updateProjectAssetById(
     id: string,
     data: Partial<ProjectAssetData>,
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
     
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [ast] = await db
     .select()
     .from(projects_assets)
     .where(
          and(
               eq(projects_assets.id, id),
               eq(projects_assets.user_id, user.id)
          )
     )
     .limit(1); 
          
     if (!ast.id) {
          throw new Error("Accès refusé!\n Cet asset ne vous appartient pas.");
     }

     try {
          const [result] = await db
          .update(projects_assets)
          .set({
               asset_url: data.asset_url || ast.asset_url,
               type: data.type || ast.type,
               role: data.role || ast.role,
               order: data.order ?? ast.order,
               updated_at: new Date(),
          })
          .where(
               and(
                    eq(projects_assets.user_id, user.id),
                    eq(projects_assets.id, ast.id)
               )
          )
          .returning();

          return {data: result.id};

     } catch (error) {
          console.error("Error updating project asset:", error);
          throw new Error("Failed to update project asset");
     }
}

export async function deleteProjectAssetById(user_id: string, id: string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
  
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [ast] = await db
  .select({id: projects_assets.id})
  .from(projects_assets)
  .where(
    and(
      eq(projects_assets.id, id),
      eq(projects_assets.user_id, user.id)
    )
  )
  .limit(1); 
     
  if (!ast.id) {
    throw new Error("Accès refusé!\n Cet asset ne vous appartient pas.");
  }

  try {
    await db
    .delete(projects_assets)
    .where(
      and(
        eq(projects_assets.user_id, user.id),
        eq(projects_assets.id, ast.id)
      )
    )

    return { success: true }
      
  } catch (error) {
    console.error("Error deleting project asset:", error);
    throw new Error("Failed to delete project asset");
  }
}
