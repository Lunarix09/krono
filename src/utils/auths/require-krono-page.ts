import "server-only";

import { redirect } from "next/navigation";
import { requireKronoUserRole } from "./auth";


export async function requireKronoPage() {
  const auth = await requireKronoUserRole();

  if (auth.status === 401 || !auth.user) {
    redirect("/");
  }

  if (auth.status === 403) {
    redirect("/unauthorized");
  }

  return auth;
}