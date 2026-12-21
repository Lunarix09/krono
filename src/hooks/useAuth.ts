
import { useSession } from 'next-auth/react';
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AuthUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  sessionId?: string;
}

interface AuthMetadata {
  userId: string;
  role: string;
  session: Record<string, any>
}

interface AuthState {
  user: AuthUser | null;
  metadata: AuthMetadata | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: string | null;
}

// cette fonction est un hook personnalisé qui utilise le hook useSession de next-auth pour récupérer les informations de session de l'utilisateur. 
// Elle renvoie un objet contenant l'utilisateur, son rôle, et des indicateurs d'authentification et de chargement.
// Elle est utilisée uniquement côté client, car elle dépend de l'état de la session qui est géré par le client.

export function useAuth(options: { redirectOnUnauthenticated?: boolean } = {}) {
     const { redirectOnUnauthenticated = true } = options;
     const router = useRouter();
     const { data: session, status: sessionStatus  } = useSession();

     const [auth, setAuth] = useState<AuthState>({
          user: null,
          metadata: null,
          isAuthenticated: false,
          isLoading: true,
          role: null,
     });
     
     useEffect(() => {
          let cancelled = false;
          
          async function checkAuth() {
               // NextAuth est encore en train de charger
               if (sessionStatus === "loading") {
                    return;
               }
          
               // Aucun JWT/session NextAuth
               if (sessionStatus === "unauthenticated") {
                    if (!cancelled) {
                         setAuth({
                              user: null,
                              metadata: null,
                              isAuthenticated: false,
                              isLoading: false,
                              role: null,
                         });
                    }
               
                    if (redirectOnUnauthenticated) router.replace("/");
                    return;
               }
               
               try {
                    const response = await fetch("/api/auth/me", {
                         method: "GET",
                         credentials: "include",
                         cache: "no-store",
                    });
          
                    const data = await response.json();
          
                    if (cancelled) return;
          
                    if (response.status === 401) {
                         setAuth({
                              user: null,
                              metadata: null,
                              isAuthenticated: false,
                              isLoading: false,
                              role: null,
                         });
               
                         if (redirectOnUnauthenticated) router.replace("/");
                         return;
                    }
          
                    if (response.status === 403) {
                         setAuth({
                              user: null,
                              metadata: null,
                              isAuthenticated: false,
                              isLoading: false,
                              role: null,
                         });
               
                         router.replace("/unauthorized");
                         return;
                    }
          
                    if (!response.ok || !data.authenticated) {
                         setAuth({
                              user: null,
                              metadata: null,
                              isAuthenticated: false,
                              isLoading: false,
                              role: null,
                         });
               
                         if (redirectOnUnauthenticated) router.replace("/");
                         return;
                    }
          
                    setAuth({
                         user: data.user ?? session?.user ?? null,
                         metadata: data.metadata ?? null,
                         isAuthenticated: true,
                         isLoading: false,
                         role: data.metadata?.role ?? data.user?.role ?? null,
                    });

               } catch {
                    if (cancelled) return;
          
                    setAuth({
                         user: null,
                         metadata: null,
                         isAuthenticated: false,
                         isLoading: false,
                         role: null,
                    });
          
                    if (redirectOnUnauthenticated) router.replace("/");
               }
          }
          
          checkAuth();
     
          return () => {
               cancelled = true;
          };
          
     }, [sessionStatus, router, session, redirectOnUnauthenticated]);

     // return {
     //      // session proviens de next-auth, depuis son initialisation dans le layout.tsx
     //      user: session?.user,
     //      isAuthenticated: status === 'authenticated',
     //      isLoading: status === 'loading',
     //      role: session?.user?.role,
     // }

     return auth;
}