"use server"

import { db } from '@/db'
import { documentStructures, templates, themes } from '@/db/schema'
import { eq, asc, desc, and } from 'drizzle-orm'
import { NextResponse } from 'next/server'

export async function getColorTheme() {
     return await db
     .select()
     .from(themes)
     .where(
          eq(themes.is_active, true)
     )
     .orderBy(desc(themes.updated_at))
}

export async function getStructure(isResume:boolean=true) {

     if(!isResume) {
          return db
          .select()
          .from(documentStructures)
          .where(
               and (
                    eq(documentStructures.type, "portfolio"),
                    eq(documentStructures.is_active, true)
               )
          )
          .orderBy(desc(documentStructures.createdAt))

     } else{
          return await db
          .select()
          .from(documentStructures)
          .where(
               and (
                    eq(documentStructures.type, "resume"),
                    eq(documentStructures.is_active, true)
               )
          )
          .orderBy(desc(documentStructures.createdAt))
     }
}

export async function getTemplate(type?:"resume"|"portfolio"|"both") {
     const respWithType = await db
     .select()
     .from(templates)
     .where(
          and (
               type ? eq(templates.type, type) : eq(templates.type, "both"),
               eq(templates.is_active, true)
          )
     )
     .orderBy(desc(templates.updated_at));

     const respWithoutType = await db
     .select()
     .from(templates)
     .where(
          and (
               eq(templates.type, "both"),
               eq(templates.is_active, true)
          )
     )
     .orderBy(desc(templates.updated_at));
     const set = new Set([...respWithType, ...respWithoutType]);
     console.log("notre set",set);

     return Array.from(set)
}

export async function createTemplates (name:string) {
     const generateSlug = (title: string) => {
          return title
               .toLowerCase()
               .trim()
               .replace(/[^a-z0-9]+/g, '-') // Remplace les caractères non alphanumériques par des tirets
               .replace(/^-+|-+$/g, ''); // Supprime les tirets au début et à la fin
     };

     const slug = generateSlug(name || "Test template");
     const newtemplates = await db.insert(templates)
     .values({
          name: name,
          slug: slug,
          type: "portfolio",
          is_premium: false,
          is_active: false
     })
     .returning();
     console.log(newtemplates, newtemplates[0].id)
}
export async function createColorTheme (name:string) {
     const newthemes = await db.insert(themes)
     .values({
          name: name,
          is_premium: false,
          is_active: false
     })
     .returning();
     console.log(newthemes, newthemes[0].id)
}
