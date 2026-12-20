"use server"

import { db } from '@/db'
import { documents, spaces } from '@/db/schema'
import { eq, asc, desc, and, ilike, } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { requireKronoUserRole } from './auths/auth'

export interface PortfolioData {
     is_published: boolean,
     title: string,
     slug: string,
     description: string,
     profil_Id: string,
     template_id: string,
     theme_id: string,
     structure_id: string,
     meta_data: {}
}

export interface ResumeData {
     is_published: boolean,
     is_main_resume: boolean,
     title: string,
     slug: string,
     storage_path?: string,
     description: string,
     profil_Id: string ,
     template_id: string,
     theme_id: string,
     structure_id: string,
     meta_data: {}
}

export async function getPortfolio(id:string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }
        
     try {
          const [portfolio] = await db
          .select()
          .from(documents)
          .where(
               and(
                    eq(documents.id, id),
                    eq(documents.user_id, user.id),
                    eq(documents.type, "portfolio")
               )
          )
          .limit(1);

          if (!portfolio) {
               throw new Error("Accès refusé!\n Cet portfolio ne vous appartient pas.");
          }

          return {data: portfolio}
     } catch (error){
          console.error("Error de récupération\n", error);
          throw new Error ("Error de récupération\n");
     }
}

export async function getPortfolioById(space_id:string) {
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
          const [portfolio] = await db
          .select()
          .from(documents)
          .where(
               and(
                    eq(documents.user_id, user.id),
                    eq(documents.type, "portfolio"),
                    eq(documents.space_id, sp.id)
               )
          )
          .orderBy(desc(documents.updated_at));

          return {data: portfolio}
     } catch (error){
          console.error("Error de récupération\n", error);
          throw new Error ("Error de récupération\n");
     }
}

export async function createPortfolioById(
     space_Id:string,
     portfolio_data: PortfolioData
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
                    eq(spaces.id, space_Id),
                    eq(spaces.user_id, user.id)
               )
          )
          .limit(1);      
     if (!sp.id) {
          throw new Error("Accès refusé!\n Cette espace ne vous appartient pas.");
     }

     try {
          const newPortfolio = await db.insert(documents)
          .values({
               user_id: user.id,
               space_id: sp.id,
               type: "portfolio",
               is_published:portfolio_data.is_published || false,
               is_main_resume: false,
               title: portfolio_data.title || "Mon Portfolio",
               slug: portfolio_data.slug || "",
               description: portfolio_data.description || "",
               profil_Id: portfolio_data.profil_Id || "",
               template_id: portfolio_data.template_id || "",
               theme_id: portfolio_data.theme_id || "",
               structureId: portfolio_data.structure_id || "",
               meta_data: portfolio_data.meta_data || {}
          })
          .returning();

          return {data: newPortfolio[0].id}
     } catch (error) {
          console.error('Erreur lors de la création du portfolio: \n', error);
          throw new Error('Erreur lors de la crétion du portfolio');
          
     }
}

export async function updatePortfolioById(
     portfolio_id: string,
     portfolio_data: Partial<PortfolioData> // ceci permet de rendre tous les champs optionnels pour la mise à jour, ainsi on peut mettre à jour un ou plusieurs champs sans avoir à fournir tous les champs du portfolio.
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [doc] = await db
          .select()
          .from(documents)
          .where(
               and(
                    eq(documents.id, portfolio_id),
                    eq(documents.user_id, user.id)
               )
          )
          .limit(1); 
     
     if (!doc.id) {
          throw new Error("Accès refusé!\n Cet portfolio ne vous appartient pas.");
     }
     
     try {
          const updatedPortfolio = await db.update(documents)
          .set({
               is_published: portfolio_data.is_published || doc.is_published,
               type: "portfolio",
               title: portfolio_data.title || doc.title || "Mon Portfolio",
               slug: portfolio_data.slug || doc.slug,
               description: portfolio_data.description || doc.description,
               profil_Id: portfolio_data.profil_Id || doc.profil_Id,
               template_id: portfolio_data.template_id || doc.template_id,
               theme_id: portfolio_data.theme_id || doc.theme_id,
               structureId: portfolio_data.structure_id || doc.structureId,
               meta_data: portfolio_data.meta_data || doc.meta_data || {},
               updated_at: new Date(),
          })
          .where(
               and(
                    eq(documents.user_id, user.id),
                    eq(documents.id, doc.id)
               )
          )
          .returning();
          
          return {data: updatedPortfolio[0].id}
     } catch (error) {
          console.error('Error updating portfolio: \n', error);
          throw new Error('Failed to update portfolio');
     }
}

export async function getMainResumes(id:string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const [resume] = await db
          .select()
          .from(documents)
          .where(
               and(
                    eq(documents.id, id),
                    eq(documents.user_id, user.id),
                    eq(documents.type, "resume"),
                    eq(documents.is_main_resume, true)
               )
          )
          .limit(1);
          if (!resume) {
               throw new Error("Accès refusé!\n Cet cv ne vous appartient pas.");
          }
          
          return {data: resume}
     } catch (error) {
          console.error('Error fetching main resume: \n', error);
          throw new Error('Failed to fetch main resume');
     }
}

export async function getMainResumeById(space_id:string) {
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
          const [resume] = await db
          .select()
          .from(documents)
          .where(
               and(
                    eq(documents.user_id, user.id),
                    eq(documents.space_id, sp.id),
                    eq(documents.type, "resume"),
                    eq(documents.is_main_resume, true)
               )
          )
          .limit(1);
          
          return {data: resume}
     } catch (error) {
          console.error('Error fetching main resume: \n', error);
          throw new Error('Failed to fetch main resume');
     }
}

export async function getResumesById(space_id:string, id?:string) {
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

     if (!sp) {
          throw new Error("Accès refusé!\n Cet espace ne vous appartient pas.");
     }     

     try {
          if (id) {   
               const doc = await db
               .select()
               .from(documents)
               .where(
                    and(
                         eq(documents.user_id, user.id),
                         eq(documents.space_id, sp.id),
                         eq(documents.id, id)
                    )
               )
               .limit(1); 
               
               if (!doc) {
                    throw new Error("Accès refusé!\n Cet cv ne vous appartient pas.");
               }

               return {data: doc};
          }

          const doc = await db
          .select()
          .from(documents)
          .where(
               and(
                    eq(documents.user_id, user.id),
                    eq(documents.type, "resume"),
                    eq(documents.space_id, sp.id)
               )
          )
          .orderBy(desc(documents.updated_at)) ;

          return {data: doc}
     } catch (error) {
          console.error('Error fetching resumes: \n', error);
          throw new Error('Failed to fetch resumes');
     }   
}

export async function createResumeById(
     space_id:string,
     resume_data: ResumeData
) {
     const { user, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user) {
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
          const newResume = await db.insert(documents)
          .values({
               user_id: user.id,
               space_id: space_id,
               type: "resume",
               is_published: resume_data.is_published || false,
               is_main_resume: resume_data.is_main_resume || false,
               title: resume_data.title || "Mon CV",
               slug: resume_data.slug || undefined,
               description: resume_data.description || undefined,
               profil_Id: resume_data.profil_Id || undefined,
               template_id: resume_data.template_id || undefined,
               theme_id: resume_data.theme_id || undefined,
               structureId: resume_data.structure_id || undefined,
               meta_data: resume_data.meta_data || {},
               views_count: 0,
          })
          .returning();
          
          return {data: newResume[0].id}
     } catch (error) {
          console.error('Error creating CV: \n', error);
          throw new Error('Failed to create CV');
     }
}

export async function duplicateResumeById(
     space_id:string,
     resume_id:string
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

     const [doc] = await db
          .select()
          .from(documents)
          .where(
               and(
                    eq(documents.id, resume_id),
                    eq(documents.user_id, user.id)
               )
          )
          .limit(1); 
     
     if (!doc || doc.id !== resume_id) {
          throw new Error("Accès refusé!\n Cet cv ne vous appartient pas.");
     }

     try {
          const newResume = await db
          .insert(documents)
          .values({
               user_id: user.id,
               space_id: sp.id,
               type: "resume",
               is_published: false,
               is_main_resume: false,
               title: doc.title || "Mon CV adapter",
               slug: `${doc.slug} copie` || undefined,
               storage_path: doc.storage_path || undefined,
               description: doc.description || undefined,
               profil_Id: doc.profil_Id || undefined,
               template_id: doc.template_id || undefined,
               theme_id: doc.theme_id || undefined,
               structureId: doc.structureId || undefined,
               meta_data: doc.meta_data || {},
               views_count: 0,
          })
          .returning();
          
          return {data: newResume[0].id}
     } catch (error) {
          console.error('Error creating CV: \n', error);
          throw new Error('Failed to create CV');
     }
}

export async function updateResumeById(
     resume_id: string,
     resume_data: Partial <ResumeData>
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [doc] = await db
          .select()
          .from(documents)
          .where(
               and(
                    eq(documents.id, resume_id),
                    eq(documents.user_id, user.id)
               )
          )
          .limit(1); 
     
     if (!doc.id) {
          throw new Error("Accès refusé!\n Cet cv ne vous appartient pas.");
     }

     try {
          const updatedCV = await db.update(documents)
          .set({
               is_published: resume_data.is_published || doc.is_published,
               is_main_resume: resume_data.is_main_resume || doc.is_main_resume || false,
               title: resume_data.title || doc.title,
               slug: resume_data.slug || doc.slug,
               storage_path: resume_data.storage_path || doc.storage_path,
               description: resume_data.description || doc.description,
               profil_Id: resume_data.profil_Id || doc.profil_Id,
               template_id: resume_data.template_id || doc.template_id,
               theme_id: resume_data.theme_id || doc.theme_id,
               structureId: resume_data.structure_id || doc.structureId,
               meta_data: resume_data.meta_data || doc.meta_data || {},
               updated_at: new Date(),
          })
          .where(
               and(
                    eq(documents.user_id, user.id),
                    eq(documents.id, resume_id)
               )
          )
          .returning();
          
          return {data: updatedCV[0].id}

     } catch (error) {
          console.error('Error updating CV: \n', error);
          throw new Error('Failed to update CV');
     }
}

export async function deleteDocumentById(documentId: string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [doc] = await db
          .select({id: documents.id})
          .from(documents)
          .where(
               and(
                    eq(documents.id, documentId),
                    eq(documents.user_id, user.id)
               )
          )
          .limit(1); 
     
     if (!doc.id) {
          throw new Error("Accès refusé!\n Cet document ne vous appartient pas.");
     }
     try {
          await db.delete(documents)
          .where(
               and(
                    eq(documents.user_id, user.id),
                    eq(documents.id, documentId)
               )
          );
          return {success: true}
     } catch (error) {
          console.error('Error deleting document: \n', error);
          throw new Error('Failed to delete document')
     }
}