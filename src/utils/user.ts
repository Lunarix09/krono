"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { requireKronoUserRole } from "@/utils/auths/auth";
import bcrypt from "bcryptjs";
import { and, desc, eq } from "drizzle-orm";


interface UserData {
     name: string;
     avatarId?: string;
     password?: string;
}



export async function getUserById(id?:string) {
     
     if (id) {
          const [u] = await db
          .select()
          .from(users)
          .where(
               eq(users.id, id)
          )
          .limit(1);

          if (!u) {
               throw new Error("Utilisateur introuvable.");
          }
     }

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
          const [updatedUser] = await db
          .select({
               id:users.id,
               user_name:users.user_name,
               email:users.email,
               avatarId:users.avatarId,
               last_login:users.last_login
          })
          .from(users)
          .where(
               eq(users.id, u.id)
          )
          .limit(1)

          return {data: {...updatedUser, ["sessionId"]:session.id} };
          
     } catch (error) {
          console.error("Erreur lors de la récupération de l'utilisateur:", error);
          throw new Error("Erreur lors de la récupération de l'utilisateur.");
     }

}

export async function updateUserById(data: Partial<UserData>) {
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
          if (!data.password) {
               const [updatedUser] = await db
               .update(users)
               .set({
                    user_name: data.name !== "" && data.name || u.user_name || "",
                    avatarId: data.avatarId || u.avatarId || "",
               })
               .where(eq(users.id, user.id))
               .returning({id: users.id});

               return {data: updatedUser.id};
          } else {
               if (data.password.length < 8) {
                    throw new Error("Le mot de passe doit contenir au moins 8 caractères.\nChiffres, lettres et caractères spéciaux compris pour plus de sécurité.");
               }
               const hashedPassword = await bcrypt.hash(data.password, 10);
               const [updatedUser] = await db
               .update(users)
               .set({
                    user_name: data.name || u.user_name || "",
                    avatarId: data.avatarId || u.avatarId || "",
                    password_hash: hashedPassword,
               })
               .where(eq(users.id, user.id))
               .returning({id: users.id});

               return {data: updatedUser.id};
          }
          
     } catch (error) {
          console.error("Erreur lors de la mise à jour de l'utilisateur:", error);
          throw new Error("Erreur lors de la mise à jour de l'utilisateur.");
     }

}
     

export async function deleteUserById() {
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
          await db.delete(users).where(eq(users.id, user.id));
          return { success: true };
     } catch (error) {
          console.error("Erreur lors de la suppression de l'utilisateur:", error);
          throw new Error("Erreur lors de la suppression de l'utilisateur.");
     }
}