import type { ResumeData } from "@/app/components/resume/ResumeRenderer";

/* Générateur de PDF texte pour les CV.
   - Le PDF contient du vrai texte (pas une image) : il est copiable et lisible par un OCR.
   - Les textes sont écrits de gauche à droite, de haut en bas, ligne par ligne.
   - Un mot n'est jamais coupé en deux lignes.
   - Le rendu suit le modèle (modern / minimal) et le thème de couleur du CV. */

export type ResumePdfOutput = {
     blob: Blob;
     pageCount: number;
     fileName: string;
};

type Palette = {
     bg: string;
     text: string;
     muted: string;
     heading: string;
     primary: string;
     border: string;
     link: string;
};

const PALETTES: Record<string, Palette> = {
     "ocean-blue": {
          bg: "#f3f4f6",
          text: "#1a2233",
          muted: "#4c5e76",
          heading: "#0f1b2d",
          primary: "#3b5a78",
          border: "#7c90ac",
          link: "#2659c9",
     },
     sunset: {
          bg: "#fffaf5",
          text: "#3a2418",
          muted: "#8a6a52",
          heading: "#7c2d12",
          primary: "#ea580c",
          border: "#fcd9b8",
          link: "#c2410c",
     },
     monochrome: {
          bg: "#ffffff",
          text: "#18181b",
          muted: "#71717a",
          heading: "#09090b",
          primary: "#18181b",
          border: "#e4e4e7",
          link: "#18181b",
     },
     forest: {
          bg: "#fbfdfb",
          text: "#1c2b1e",
          muted: "#52664f",
          heading: "#14251a",
          primary: "#16a34a",
          border: "#d6e8d6",
          link: "#15803d",
     },
};

const SECTION_SECTIONS: Record<string, string[]> = {
     professional: ["profile", "experience", "skills", "projects", "education", "references"],
     academic: ["profile", "education", "experience", "publications", "projects", "awards", "skills", "interests", "references"],
     fellowship: ["profile", "experience", "education", "awards", "leadership", "skills", "interests", "projects", "references"],
};

export function normalizePdfTheme(theme?: string): string {
     const slug = (theme || "ocean-blue")
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
     return PALETTES[slug] ? slug : "ocean-blue";
}

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN_X = 16;
const MARGIN_TOP = 15;
const MARGIN_BOTTOM = 16;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

function formatMonthYear(value?: string | Date | null): string {
     if (!value) return "";
     const d = typeof value === "string" ? new Date(value) : value;
     if (isNaN(d.getTime())) return typeof value === "string" ? value : "";
     return d.toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
}

function formatRange(start?: string | Date | null, end?: string | Date | null, isOngoing?: boolean): string {
     const startLabel = formatMonthYear(start);
     const endLabel = isOngoing ? "Présent" : formatMonthYear(end);
     return [startLabel, endLabel].filter(Boolean).join(" – ");
}

function splitBullets(description?: string): string[] {
     if (!description) return [];
     return description
          .split(/\r?\n/)
          .map((line) => line.trim().replace(/^[-•*]\s*/, ""))
          .filter(Boolean);
}

function joinParts(parts: Array<string | undefined | null>, sep = " · "): string {
     return parts.filter((p) => p && String(p).trim()).join(sep);
}

async function buildResumeDoc(data: ResumeData) {
     const { jsPDF } = await import("jspdf");
     const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });

     const palette = PALETTES[normalizePdfTheme(data.colorTheme)] ?? PALETTES["ocean-blue"];
     const template = data.template === "minimal" ? "minimal" : "modern";
     const structure = SECTION_SECTIONS[data.structure] ?? SECTION_SECTIONS.professional;

     let y = MARGIN_TOP;

     const lineHeightFor = (size: number) => Math.max(3.4, size * 0.5);

     const fillBackground = () => {
          doc.setFillColor(palette.bg);
          doc.rect(0, 0, PAGE_W, PAGE_H, "F");
     };

     const newPage = () => {
          doc.addPage();
          fillBackground();
          y = MARGIN_TOP;
     };

     const ensure = (height: number) => {
          if (y + height > PAGE_H - MARGIN_BOTTOM) newPage();
     };

     const setStyle = (size: number, style: "normal" | "bold" | "italic" | "bolditalic", color: string) => {
          doc.setFont("helvetica", style);
          doc.setFontSize(size);
          doc.setTextColor(color);
     };

     // Découpe un texte en lignes sans jamais couper un mot.
     const wrap = (text: string, maxWidth: number): string[] => {
          const out: string[] = [];
          const paragraphs = String(text ?? "")
               .replace(/\r\n/g, "\n")
               .split("\n");
          for (const para of paragraphs) {
               const words = para.trim().split(/\s+/).filter(Boolean);
               if (!words.length) {
                    out.push("");
                    continue;
               }
               let line = "";
               for (const word of words) {
                    const candidate = line ? `${line} ${word}` : word;
                    if (!line || doc.getTextWidth(candidate) <= maxWidth) {
                         line = candidate;
                    } else {
                         out.push(line);
                         line = word;
                    }
               }
               if (line) out.push(line);
          }
          return out.length ? out : [""];
     };

     const drawParagraph = (
          text: string,
          opts: { size?: number; style?: "normal" | "bold" | "italic" | "bolditalic"; color?: string; x?: number; width?: number; centered?: boolean } = {},
     ) => {
          const size = opts.size ?? 9.4;
          const style = opts.style ?? "normal";
          const color = opts.color ?? palette.text;
          const x = opts.x ?? MARGIN_X;
          const width = opts.width ?? CONTENT_W;
          const lh = lineHeightFor(size);

          setStyle(size, style, color);
          const lines = wrap(text, width);
          for (const line of lines) {
               if (!line) {
                    y += lh * 0.45;
                    continue;
               }
               ensure(lh);
               if (opts.centered) {
                    doc.text(line, x + width / 2, y + lh * 0.78, { align: "center" });
               } else {
                    doc.text(line, x, y + lh * 0.78);
               }
               y += lh;
          }
     };

     const drawSectionTitle = (label: string) => {
          // Garde le titre avec le premier élément de la section (pas de titre seul en bas de page).
          ensure(32);
          y += 3;
          const size = 9.6;
          const lh = lineHeightFor(size);
          setStyle(size, "bold", template === "minimal" ? palette.heading : palette.primary);
          doc.text(label.toUpperCase(), MARGIN_X, y + lh * 0.78);
          doc.setDrawColor(palette.border);
          doc.setLineWidth(0.25);
          doc.line(MARGIN_X, y + lh + 1.1, PAGE_W - MARGIN_X, y + lh + 1.1);
          y += lh + 3.4;
     };

     const drawBullets = (description?: string) => {
          const items = splitBullets(description);
          const size = 9.2;
          const lh = lineHeightFor(size);
          const indent = 4.2;
          for (const item of items) {
               setStyle(size, "normal", palette.text);
               const lines = wrap(item, CONTENT_W - indent);
               for (let i = 0; i < lines.length; i++) {
                    if (!lines[i]) continue;
                    ensure(lh);
                    if (i === 0) doc.text("•", MARGIN_X, y + lh * 0.78);
                    doc.text(lines[i], MARGIN_X + indent, y + lh * 0.78);
                    y += lh;
               }
          }
          if (items.length) y += 1.2;
     };

     const drawRowHeader = (title: string, subtitle?: string) => {
          ensure(14);
          drawParagraph(title, { size: 10.2, style: "bold", color: palette.heading });
          if (subtitle) drawParagraph(subtitle, { size: 8.8, style: "normal", color: palette.muted });
          y += 0.4;
     };

     fillBackground();

     const { profile } = data;
     const socialLinks = Object.entries(profile.social_links || {}).filter(([, url]) => Boolean(url));
     const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim();

     // En-tête
     if (template === "minimal") {
          drawParagraph(fullName || "CV", { size: 20, style: "bold", color: palette.primary, centered: true });
          if (profile.headline) drawParagraph(profile.headline, { size: 10.5, style: "normal", color: palette.heading, centered: true });
     } else {
          drawParagraph(fullName || "CV", { size: 21, style: "bold", color: palette.heading });
          if (profile.headline) drawParagraph(profile.headline, { size: 10.5, style: "normal", color: palette.primary });
     }

     y += 1;

     const contactParts = [
          profile.email,
          profile.phone,
          profile.location,
          profile.website,
     ].filter(Boolean) as string[];
     for (const [label, url] of socialLinks) contactParts.push(`${label} : ${url}`);
     if (contactParts.length) {
          drawParagraph(contactParts.join("  ·  "), {
               size: 8.6,
               style: "normal",
               color: palette.muted,
               centered: template === "minimal",
          });
     }

     if (template === "minimal") {
          ensure(4);
          y += 2;
          doc.setDrawColor(palette.border);
          doc.setLineWidth(0.3);
          doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
          y += 2;
     }

     const experiences = data.experiences ?? [];
     const educations = data.educations ?? [];
     const skills = data.skills ?? [];
     const interests = data.interests ?? [];
     const awards = data.awards ?? [];
     const projects = data.projects ?? [];
     const references = data.reference ?? [];
     const engagements = data.engagements ?? [];

     const schoolEducations = educations.filter((ed) => !ed.isCertification);
     const certEducations = educations.filter((ed) => ed.isCertification);
     const hardSkills = skills.filter((s) => s.type === "hard");
     const softSkills = skills.filter((s) => s.type !== "hard");

     const renderSection = (key: string) => {
          switch (key) {
               case "profile": {
                    if (!profile.summary) return;
                    drawSectionTitle("Profil");
                    drawParagraph(profile.summary, { size: 9.4 });
                    y += 1.5;
                    return;
               }
               case "experience": {
                    if (!experiences.length) return;
                    drawSectionTitle("Expérience professionnelle");
                    for (const exp of experiences) {
                         if (!exp.title && !exp.company) continue;
                         drawRowHeader(
                              exp.title || exp.company || "",
                              joinParts([exp.company, exp.location, formatRange(exp.startDate, exp.endDate, exp.isCurrent)]),
                         );
                         drawBullets(exp.description);
                         y += 2;
                    }
                    return;
               }
               case "education": {
                    if (!schoolEducations.length) return;
                    drawSectionTitle("Formation");
                    for (const edu of schoolEducations) {
                         drawRowHeader(
                              edu.degree || edu.school || "",
                              joinParts([edu.degree ? edu.school : undefined, formatRange(edu.startDate, edu.endDate, edu.isCurrent)]),
                         );
                         y += 2;
                    }
                    return;
               }
               case "awards": {
                    if (!awards.length && !certEducations.length) return;
                    drawSectionTitle("Distinctions et certifications");
                    for (const award of awards) {
                         drawRowHeader(
                              award.title || "",
                              joinParts([award.issuer, award.obtaining_date ? formatMonthYear(award.obtaining_date) : undefined]),
                         );
                         if (award.description) drawParagraph(award.description, { size: 9.2 });
                         y += 2;
                    }
                    for (const edu of certEducations) {
                         drawRowHeader(
                              edu.school || edu.degree || "",
                              joinParts([edu.degree ? `Certification · ${edu.degree}` : "Certification", formatRange(edu.startDate, edu.endDate, edu.isCurrent)]),
                         );
                         y += 2;
                    }
                    return;
               }
               case "leadership": {
                    if (!engagements.length) return;
                    drawSectionTitle("Engagements et leadership");
                    for (const eng of engagements) {
                         drawRowHeader(
                              eng.role ? `${eng.title} — ${eng.role}` : eng.title,
                              joinParts([eng.organization, formatRange(eng.startDate, eng.endDate, eng.isOngoing)]),
                         );
                         drawBullets(eng.description);
                         y += 2;
                    }
                    return;
               }
               case "skills": {
                    if (!skills.length) return;
                    drawSectionTitle("Compétences");
                    for (const skill of hardSkills) {
                         const features = skill.features ? skill.features.split(",").map((f) => f.trim()).join(", ") : "";
                         drawParagraph(`${skill.name}${features ? ` : ${features}` : ""}`, { size: 9.2 });
                    }
                    if (softSkills.length) {
                         const soft = softSkills
                              .map((s) => s.features?.split(",").map((f) => f.trim()).join(", ") || s.name)
                              .filter(Boolean)
                              .join(" · ");
                         drawParagraph(`Qualités : ${soft}`, { size: 9.2 });
                    }
                    y += 1.5;
                    return;
               }
               case "interests": {
                    if (!interests.length) return;
                    drawSectionTitle("Centres d'intérêt");
                    drawParagraph(interests.join("  ·  "), { size: 9.2 });
                    y += 1.5;
                    return;
               }
               case "projects": {
                    if (!projects.length) return;
                    drawSectionTitle("Projets");
                    for (const project of projects) {
                         drawRowHeader(project.title || "");
                         if (project.url) drawParagraph(project.url, { size: 8.8, color: palette.link });
                         drawBullets(project.description);
                         y += 2;
                    }
                    return;
               }
               case "references": {
                    if (!references.length) return;
                    drawSectionTitle("Références");
                    for (const ref of references) {
                         drawParagraph(
                              joinParts([ref.name, ref.title, ref.structure, ref.contact]),
                              { size: 9.2 },
                         );
                    }
                    y += 1.5;
                    return;
               }
               default:
                    return;
          }
     };

     for (const key of structure) renderSection(key);

     // Pied de page : numéro de page.
     const total = doc.getNumberOfPages();
     for (let i = 1; i <= total; i++) {
          doc.setPage(i);
          setStyle(7.5, "normal", palette.muted);
          doc.text(`${i} / ${total}`, PAGE_W - MARGIN_X, PAGE_H - 8, { align: "right" });
     }

     return { doc, pageCount: total };
}

export async function countResumePages(data: ResumeData): Promise<number> {
     try {
          const { pageCount } = await buildResumeDoc(data);
          return pageCount;
     } catch {
          return 1;
     }
}

export async function generateResumePdf(data: ResumeData, opts?: { fileName?: string }): Promise<ResumePdfOutput> {
     const { doc, pageCount } = await buildResumeDoc(data);

     const safeName = (value?: string) => (value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
     const first = safeName(data.profile.firstName).toLowerCase() || "cv";
     const last = safeName(data.profile.lastName).toLowerCase();
     const fallback = `cv-${last ? `${last}-` : ""}${first}.pdf`.replace(/-+/g, "-");
     const fileName = opts?.fileName || fallback;

     const blob = doc.output("blob") as Blob;
     return { blob, pageCount, fileName };
}
