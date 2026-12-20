"use client";

import { EngagementType } from "@/utils/engagements";
import MinimalResume from "./templates/MinimalResume";
import { generateResumeFileName } from "@/utils/generateResumeFileName";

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

const structureSections = {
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
     storagePath: string;
     signedUrl: string;
};
   
export const generateAndStoreResumePdf = async (
     doc: { id: string; firstName: string; lastName: string },
     resumeRef: React.RefObject<HTMLDivElement | null>
): Promise<StoredPdfResult> => {
     const element = resumeRef.current;
   
     if (!element) {
       throw new Error("La référence du CV est introuvable.");
     }
   
     const html2pdf = (await import("html2pdf.js")).default;
     const file_name = generateResumeFileName(doc.firstName, doc.lastName);
   
     const pdfBlob = await html2pdf()
     .set({
          margin: 0,
          filename: `${file_name}`,
          image: {
               type: "jpeg",
               quality: 0.98,
          },
          html2canvas: {
               scale: 2,
               useCORS: true,
          },
          jsPDF: {
               unit: "mm",
               format: "a4",
               orientation: "portrait",
          },
          pagebreak: {
               mode: ["css", "legacy"],
          },
     } as any)
     .from(element)
     .outputPdf("blob");
   
     const formData = new FormData();
     formData.append("file", pdfBlob, `${file_name}`);
     formData.append("documentId", doc.id);
   
     const response = await fetch("/api/documents/pdf", {
       method: "POST",
       body: formData,
     });
   
     const result = await response.json();
   
     if (!response.ok) {
       throw new Error(result.error || "Erreur lors du stockage du PDF.");
     }
   
     return result;
   };

export const handleResumeDownload = async (
     doc: Record<string, any>,
     resumeRef: React.RefObject<HTMLDivElement>
) => {
     if (!resumeRef.current) return;

     // 1. Enregistrer le téléchargement
     const response = await fetch(`/api/documents/${doc.id}/download`, {
     method: "POST",
     });

     if (!response.ok) {
     throw new Error("Unable to register download");
     }

     // 2. Générer le PDF
     const html2pdf = (await import("html2pdf.js")).default;

     await html2pdf()
     .set({
          margin: 0,
          filename: `${doc.title || "resume"}.pdf`,
          image: {
               type: "jpeg",
               quality: 0.98,
          },
          html2canvas: {
               scale: 2,
               useCORS: true,
          },
          jsPDF: {
               unit: "mm",
               format: "a4",
               orientation: "portrait",
          },

          // html2pdf.js supporte cette option,
          // mais les typings peuvent ne pas la déclarer.
          pagebreak: {
               mode: ["css", "legacy"],
          },
     } as any)
     .from(resumeRef.current)
     .save();
};

interface ResumeRendererProps {
     data: ResumeData;
     ref: React.RefObject<HTMLDivElement | null>;
     isEditing: boolean;
}

export function ResumeRenderer({ data, ref, isEditing }: ResumeRendererProps) {
     switch (data.template) {
     // case "modern":
     //      return <ModernResume 
     //           data={data} 
     //           ref={ref} 
     //           isEditing={isEditing} 
     //           handleResumeDownload={handleResumeDownload}
     //      />;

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
