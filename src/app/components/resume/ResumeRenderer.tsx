"use client";

import { EngagementType } from "@/utils/engagements";
import MinimalResume from "./templates/MinimalResume";
import ModernResume from "./templates/ModernResume";
import { generateResumePdf } from "@/utils/resumePdf";

export type ResumeTemplate = 
     | "modern" 
     | "minimal" 
     | "executive"
;

export type ResumeStructure =
     | "professional"
     | "academic"
     | "fellowship"
;
export const ResumeStructureList = [
     "Professionnelle",
     "Académique",
     "Programme et Bourse"
];

export interface ResumeData {
     id:string,
     structure: ResumeStructure;
     template: ResumeTemplate;
     colorTheme: string;
     profile: {
          firstName: string;
          lastName: string;
          headline?: string;
          summary?: string;
          email?: string;
          phone?: string;
          location?: string;
          website?: string;
          social_links: Record<string, string>;
     };
     experiences?: Experience[];
     educations: Education[];
     skills: Skill[];
     interests: string[];
     awards: Award[],
     projects?: Project[];
     // publications?: Publication[];
     reference?: Reference[];
     engagements?: Engagement[];
}

export interface Reference {
     id: string;
     name: string,
     title: string,
     structure: string,
     contact: string,
}

export interface Engagement {
     id: string;
     title: string;
     organization?: string;
     role?: string;
     type: EngagementType;
     startDate?: Date | null;
     endDate?: Date | null;
     isOngoing: boolean;
     description?: string;
     url?: string;
}

export interface Experience {
     id: string;
     company: string;
     location: string;
     title: string;
     startDate?: string;
     endDate?: string;
     isCurrent: boolean;
     description?: string;
}

export interface Education {
     id: string;
     school: string;
     degree: string;
     startDate?: string;
     endDate?: string;
     isCurrent: boolean;
     isCertification: boolean;
}

export interface Skill {
     id: string;
     name: string;
     type: string,
     level?: number,
     features?: string,  
     category?: string,
}

export interface Award {
     id: string;
     title: string,
     issuer: string,
     description: string,
     obtaining_date: Date,
}

export interface Project {
     id: string;
     title: string;
     description?: string;
     url?: string;
}

export const structureSections = {
     professional: [
          "profile",
          "experience",
          "skills",
          "projects",
          "education",
          "references",
     ],
   
     academic: [
          "profile",
          "education",
          "experience",
          "publications",
          "projects",
          "awards",
          "skills",
          "interests",
          "references"
     ],
   
     fellowship: [
          "profile",
          "experience",
          "education",
          "awards",
          "leadership",
          "skills",
          "interests",
          "projects",
          "references",
     ],
} satisfies Record<ResumeStructure, string[]>;

export type StoredPdfResult = {
     url: string;
     token: string;
     fileName: string;
     pageCount: number;
     storagePath: string;
};

/* Génère un PDF texte (copiable, compatible OCR) à partir des données du CV,
   puis l'enregistre en base. Le lien public est renvoyé dans storagePath. */
export const generateAndStoreResumePdf = async (
     doc: { id: string; firstName: string; lastName: string },
     data: ResumeData
): Promise<StoredPdfResult> => {
     const { blob, fileName, pageCount } = await generateResumePdf(data);

     const formData = new FormData();
     formData.append("file", blob, fileName);
     formData.append("documentId", doc.id);
     formData.append("pageCount", String(pageCount));

     const response = await fetch("/api/documents/pdf", {
          method: "POST",
          body: formData,
     });

     const result = await response.json();

     if (!response.ok) {
          throw new Error(result.error || "Erreur lors du stockage du PDF.");
     }

     return { ...result, storagePath: result.url };
};

/* Ouvre le PDF déjà enregistré pour ce CV (lien public). */
export const handleResumeDownload = async (
     doc: Record<string, any>,
     _resumeRef?: unknown
) => {
     const response = await fetch(`/api/documents/pdf?documentId=${encodeURIComponent(doc.id)}`);
     const result = await response.json().catch(() => ({}));
     if (!response.ok || !result.url) {
          throw new Error("Aucun PDF disponible pour ce CV.");
     }
     window.open(result.url, "_blank", "noopener,noreferrer");
};

interface ResumeRendererProps {
     data: ResumeData;
     ref: React.RefObject<HTMLDivElement | null>;
     isEditing: boolean;
}

export function ResumeRenderer({ data, ref, isEditing }: ResumeRendererProps) {
     switch (data.template) {
     case "modern":
          return <ModernResume
               data={data}
               structure={structureSections[data.structure]}
               ref={ref}
               isEditing={isEditing}
               handleDownload={handleResumeDownload}
          />;

     case "minimal":
          return <MinimalResume 
               data={data} 
               structure={structureSections[data.structure]} 
               ref={ref} 
               isEditing={isEditing} 
               handleDownload={handleResumeDownload}
          />;

     // case "executive":
     //      return <ExecutiveResume 
     //           data={data} 
     //           ref={ref} 
     //           isEditing={isEditing} 
     //           handleResumeDownload={handleResumeDownload}
     //      />;

     default:
          return null;
     }
}
