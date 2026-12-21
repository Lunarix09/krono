"use client";

import { useRef } from "react";
import Link from "next/link";
import ModernResume from "@/app/components/resume/templates/ModernResume";
import MinimalResume from "@/app/components/resume/templates/MinimalResume";
import { ResumeData, structureSections } from "@/app/components/resume/ResumeRenderer";

const demoData: ResumeData = {
     id: "demo",
     structure: "professional",
     template: "modern",
     colorTheme: "ocean-blue",
     profile: {
          firstName: "Camille",
          lastName: "Moreau",
          headline: "Développeuse full-stack · Freelance & études",
          summary:
               "Développeuse full-stack orientée produit. Je construis des applications web sobres et accessibles, du prototype à la mise en production. À l'aise en autonomie comme en équipe pluridisciplinaire.",
          email: "camille.moreau@example.com",
          phone: "+33 6 12 34 56 78",
          location: "Lyon, France",
          website: "camille-moreau.dev",
          social_links: {
               linkedin: "linkedin.com/in/camille-moreau",
               github: "github.com/camille-moreau",
          },
     },
     experiences: [
          {
               id: "xp-1",
               title: "Développeuse full-stack",
               company: "Studio Lumen",
               location: "Lyon",
               startDate: "2024-09-01",
               isCurrent: true,
               description:
                    "• Développement d'une plateforme SaaS (Next.js, PostgreSQL) utilisée par 2 000 utilisateurs.\n• Réduction du temps de chargement de 38 % grâce à un découpage serveur et un cache ciblé.\n• Encadrement de deux stagiaires et mise en place des revues de code.",
          },
          {
               id: "xp-2",
               title: "Développeuse front-end (alternance)",
               company: "Atelier Nord",
               location: "Grenoble",
               startDate: "2022-09-01",
               endDate: "2024-06-30",
               isCurrent: false,
               description:
                    "• Création d'une bibliothèque de composants React accessible (WCAG AA).\n• Migration d'un back-office legacy vers une architecture modulaire.",
          },
     ],
     educations: [
          {
               id: "ed-1",
               school: "INSA Lyon",
               degree: "Diplôme d'ingénieur Informatique",
               startDate: "2021-09-01",
               endDate: "2026-06-30",
               isCurrent: true,
               isCertification: false,
          },
          {
               id: "ed-2",
               school: "AWS",
               degree: "Cloud Practitioner",
               startDate: "2025-02-01",
               endDate: "2025-02-28",
               isCurrent: false,
               isCertification: true,
          },
     ],
     skills: [
          { id: "sk-1", name: "Langages", type: "hard", features: "TypeScript, Python, SQL" },
          { id: "sk-2", name: "Frameworks", type: "hard", features: "React, Next.js, Node.js" },
          { id: "sk-3", name: "Outils", type: "hard", features: "Git, Docker, PostgreSQL" },
          { id: "sk-4", name: "Qualités", type: "soft", features: "Rigueur, pédagogie, autonomie" },
     ],
     interests: ["Photographie argentique", "Randonnée", "Cuisine italienne"],
     awards: [
          {
               id: "aw-1",
               title: "Prix du meilleur projet étudiant",
               issuer: "Hackathon Rhône 2025",
               description: "Application de covoiturage solidaire, 1re place sur 42 équipes.",
               obtaining_date: new Date("2025-04-12"),
          },
     ],
     projects: [
          {
               id: "pr-1",
               title: "Kröno",
               description:
                    "• Plateforme de gestion d'identités numériques avec génération de CV ATS.\n• Architecture Next.js, Drizzle ORM, PostgreSQL, Tailwind CSS.",
               url: "github.com/camille-moreau/krono",
          },
     ],
     reference: [
          {
               id: "ref-1",
               name: "Julien Bernard",
               title: "CTO",
               structure: "Studio Lumen",
               contact: "julien.bernard@example.com",
          },
     ],
     engagements: [
          {
               id: "eng-1",
               title: "Tutrice",
               organization: "INSA Lyon",
               role: "Bénévole",
               type: "volunteering",
               startDate: new Date("2023-09-01"),
               isOngoing: true,
               description: "• Accompagnement de 12 étudiants de première année en algorithmique.",
          },
     ],
};

export default function ResumePreviewPage() {
     const modernRef = useRef<HTMLDivElement | null>(null);
     const minimalRef = useRef<HTMLDivElement | null>(null);

     return (
          <main className="min-h-screen bg-krono-navy-1000 text-krono-gray-200 flex flex-col items-center gap-10 px-4 py-10">
               <div className="w-full max-w-[860px] flex flex-wrap items-center justify-between gap-3">
                    <h1 className="font-bricolage_grotesque text-xl text-krono-white">Aperçu des templates de CV</h1>
                    <Link href="/" className="a text-krono-gray-200 hover:text-krono-white">Retour à l'accueil</Link>
               </div>
               <ModernResume
                    data={demoData}
                    structure={structureSections.professional}
                    ref={modernRef}
                    isEditing={false}
               />
               <MinimalResume
                    data={demoData}
                    structure={structureSections.professional}
                    ref={minimalRef}
                    isEditing={false}
               />
          </main>
     );
}
