import React from 'react'
import { ResumeData, Skill } from '../ResumeRenderer'

/* Helpers et briques visuelles communs aux templates de CV.
   Les couleurs passent uniquement par les variables --doc-color-* (themes.css). */

export interface ResumeProps {
     data: ResumeData;
     structure: string[];
     ref: React.RefObject<HTMLDivElement | null>;
     isEditing: boolean;
     handleDownload?: (doc: Record<string, any>, resumeRef: React.RefObject<HTMLDivElement>) => Promise<void>;
}

// ---------- Helpers de données ----------

export function formatMonthYear(value?: string | Date | null): string {
     if (!value) return ''
     const d = typeof value === 'string' ? new Date(value) : value
     if (isNaN(d.getTime())) return typeof value === 'string' ? value : ''
     return d.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
}

export function formatRange(start?: string | Date | null, end?: string | Date | null, isOngoing?: boolean): string {
     const startLabel = formatMonthYear(start)
     const endLabel = isOngoing ? 'Présent' : formatMonthYear(end)
     return [startLabel, endLabel].filter(Boolean).join(' – ')
}

export function bulletsFromDescription(description?: string): string[] {
     if (!description) return [];
     return description
          .split('\n')
          .map((line) => line.trim().replace(/^[-•*]\s*/, ''))
          .filter(Boolean)
}

export function normalizeThemeSlug(theme?: string): string {
     return (theme || 'ocean-blue').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'ocean-blue'
}

export function splitSkills(skills: Skill[]) {
     return {
          hardSkills: skills.filter((s) => s.type === 'hard'),
          softSkills: skills.filter((s) => s.type !== 'hard'),
     }
}

export function formatSkillFeatures(skill: Skill): string {
     return skill.features
          ?.split(',')
          .map((item) => item.trim())
          .join(', ') || ''
}

// ---------- Briques visuelles ----------

export const SectionTitle = ({
     children,
     tone = 'primary',
}: {
     children: React.ReactNode;
     tone?: 'primary' | 'heading';
}) => (
     <h2
          className="w-full text-start text-[11px] font-bold uppercase tracking-[0.16em] mb-2.5 pb-1 border-b"
          style={{
               color: tone === 'primary' ? 'var(--doc-color-primary)' : 'var(--doc-color-heading)',
               borderColor: 'var(--doc-color-border)',
               fontFamily: 'var(--doc-font-heading)',
          }}
     >
          {children}
     </h2>
)

export const RowHeader = ({
     title,
     meta,
     subtitle,
     location,
}: {
     title: React.ReactNode;
     meta?: string;
     subtitle?: React.ReactNode;
     location?: string;
}) => (
     <div>
          <div className="flex justify-between items-baseline flex-wrap gap-x-3">
               <h3 className="text-[13px] font-semibold" style={{ color: 'var(--doc-color-heading)' }}>
                    {title}
               </h3>
               {meta && (
                    <span className="text-[11px] whitespace-nowrap font-medium" style={{ color: 'var(--doc-color-text-muted)' }}>
                         {meta}
                    </span>
               )}
          </div>
          {(subtitle || location) && (
               <div className="flex justify-start items-baseline flex-wrap gap-x-2 mt-0.5 text-[12px]" style={{ color: 'var(--doc-color-text-muted)' }}>
                    {subtitle && <span className="italic">{subtitle}</span>}
                    {location && <span>• {location}</span>}
               </div>
          )}
     </div>
)

export const Bullets = ({ items }: { items: string[] }) => {
     if (!items.length) return null
     return (
          <ul
               className="list-disc list-outside pl-4 mt-1.5 space-y-0.5 text-[12.5px] leading-snug"
               style={{ color: 'var(--doc-color-text)' }}
          >
               {items.map((line, i) => (
                    <li key={i}>{line}</li>
               ))}
          </ul>
     )
}
