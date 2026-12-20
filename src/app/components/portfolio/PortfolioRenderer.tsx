"use client";

export const PortfolioStructureList = [
  "Professionnelle",
  "Personnelle",
];

export type PortfolioTemplate = 
     |"modern" 
     | "minimal"
;

export type PortfolioStructure = "professional" | "personal";

export interface PortfolioData {
     id: string;
     structure: PortfolioStructure;
     template: PortfolioTemplate;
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
     educations: Education[];
     skills: Skill[];
     projects?: Project[];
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
     type: string;
     level?: number;
     features?: string;
     category?: string;
}

export interface Project {
     id: string;
     title: string;
     description?: string;
     coverImage?: string | File;
     link?: string;
     skills?: string[];
     start_date?: Date | null;
     end_date?: Date | null;
     galleryImages?: (string | File)[];
     participants?: string[];
     docsSup?: (string | File)[];
}

const structureSections = {
     professional: [
          "about-me",
          "experience",
          "skills",
          "projects",
          "education",
          "contact-me",
     ],

     personal: [
          "about-me",
          "skills",
          "education",
          "projects",
          "contact-me",
     ],
} satisfies Record<PortfolioStructure, string[]>;

interface PortfolioRendererProps {
     data: PortfolioData;
     isEditing: boolean;
}

export function PortfolioRenderer({
     data,
     isEditing,
}: PortfolioRendererProps) {
     switch (data.template) {
          case "modern":
               return (
                    <ModernPortfolio
                         data={data}
                         isEditing={isEditing}
                         handleDownload={handleDownload}
                    />
               );

          case "minimal":
               return (
                    <MinimalPortfolio
                         data={data}
                         isEditing={isEditing}
                         handleDownload={handleDownload}
                    />
               );

          default:
               return null;
     }
}