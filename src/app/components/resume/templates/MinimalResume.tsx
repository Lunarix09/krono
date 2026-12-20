import React from 'react'
import { ResumeData, Skill } from '../ResumeRenderer'

interface ResumeProps {
  data: ResumeData;
  structure: string[];
  ref: React.RefObject<HTMLDivElement | null>
  isEditing: boolean;
  handleDownload?: (doc: Record<string, any>, resumeRef: React.RefObject<HTMLDivElement>) => Promise<void>;
}



// ---------- Helpers ----------

function formatMonthYear(value?: string | Date | null): string {
     if (!value) return ''
     const d = typeof value === 'string' ? new Date(value) : value
     if (isNaN(d.getTime())) return typeof value === 'string' ? value : ''
     return d.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
}

function formatRange(start?: string | Date | null, end?: string | Date | null, isOngoing?: boolean): string {
     const startLabel = formatMonthYear(start)
     const endLabel = isOngoing ? 'Présent' : formatMonthYear(end)
     return [startLabel, endLabel].filter(Boolean).join(' – ')
}

function bulletsFromDescription(description?: string): string[] {
     if (!description) return [];

     return description
     .split('\n')
     .map((line) => line.trim().replace(/^[-•*]\s*/, ''))
     .filter(Boolean)
}

// ---------- Presentational bits ----------

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <div
     className=" w-full text-start text-[11px] font-bold uppercase tracking-[0.16em] mb-2 pb-1 border-b-[1.3px] "
     style={{ color: 'var(--doc-color-heading)', borderColor: 'var(--doc-color-border)' }}
  >
     {children}
  </div>
)

const RowHeader = ({
     title,
     meta,
     subtitle,
     location,
}: {
     title: React.ReactNode
     meta?: string
     subtitle?: React.ReactNode
     location?: string
}) => (
     <div>
          <div className="flex justify-between items-baseline flex-wrap gap-x-3">
               <h3 className="text-[13px] font-semibold" style={{ color: 'var(--doc-color-heading)' }}>
                    {title}
               </h3>
               {meta && (
                    <span className="text-[11px] whitespace-nowrap" style={{ color: 'var(--doc-color-text-muted)' }}>
                         {meta}
                    </span>
               )}
          </div>
          {(subtitle || location) && (
               <div className="flex justify-start items-baseline flex-wrap gap-x-2 font-medium ">
               {subtitle && (
                    <p className="text-[12.5px] italic" style={{ color: 'var(--doc-color-text-muted)' }}>
                    {subtitle}
                    </p>
               )}
               {location && (
                    <span className="text-[11px]" style={{ color: 'var(--doc-color-text-muted)' }}>
                    • &nbsp;{location}
                    </span>
               )}
               </div>
          )}
     </div>
)

const Bullets = ({ items }: { items: string[] }) => {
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

// ---------- Component ----------

const MinimalResume = ({ data, structure, ref, isEditing, handleDownload }: ResumeProps) => {
     const {
          profile,
          experiences = [],
          educations = [],
          skills = [],
          interests = [],
          awards = [],
          projects = [],
          reference = [],
          engagements = [],
     } = data;

     // Ordre imposé pour le template "fellowship" — ATS-friendly : une seule
     // colonne, pas d'icônes, pas de tableaux, hiérarchie de titres claire.
     const SECTION_ORDER = [...structure] as const

     type SectionKey = typeof SECTION_ORDER[number];
     

     const renderSection = (key: SectionKey): React.ReactNode => {
          switch (key) {
               case 'profile': {
                    const socialLinks = Object.entries(profile.social_links || {})

                    return (
                         <header key="profile" className=" w-full flex flex-col justify-start items-center" 
                              style={{                                     
                              }}
                         >
                              <h1
                                   className="text-[24px] font-bold tracking-tight"
                                   style={{ color: 'var(--doc-color-primary)', fontFamily: 'var(--doc-font-heading)' }}
                              >
                                   {profile.firstName} {profile.lastName}
                              </h1>
                              {profile.headline && (
                                   <p className="text-[13px] mt-1 font-medium" style={{ color: 'var(--doc-color-heading)' }}>
                                        {profile.headline}
                                   </p>
                              )}
                              {(profile || socialLinks.length > 0) && (
                                   <div className="flex justify-center items-start flex-wrap gap-x-3 gap-y-1 mt-2 text-[12px] border-b mb-5 pb-4 " 
                                        style={{ 
                                             color: 'var(--doc-color-text-muted)', 
                                             borderColor: 'var(--doc-color-border)'
                                        }}
                                   >
                                        {profile.email && <div><span className=' font-semibold' >Email:</span> <span style={{ color: 'var(--doc-color-text-link)' }} >{profile.email}</span></div>}
                                        {profile.phone && <div><span className=' font-semibold' >Téléphone:</span> <span>{profile.phone}</span></div>}
                                        {profile.location && <div><span className=' font-semibold' >Addresse:</span> <span>{profile.location}</span></div>}
                                        {socialLinks.map(([label, url]) => url && (
                                             <span key={label}>
                                                 <span className=' font-semibold' >{label}</span>: {url}, 
                                             </span>
                                        ))}
                                   </div> 
                              )}
                              {profile.summary && (
                                   <div className=' w-full flex flex-col justify-start items-start gap-2 my-3 ' >
                                        <SectionTitle>
                                             <span className=' pb-px pl-1  border-l-2'
                                                  style={{ 
                                                       borderColor: 'var(--doc-color-border)'
                                                  }} 
                                             >
                                                  Profil
                                             </span>
                                        </SectionTitle>
                                        
                                        <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--doc-color-text)' }}>
                                             {profile.summary}
                                        </p>
                                   </div>
                              )}
                         </header>
                    )
               }

               case 'experience': {
                    if (!experiences.length) return null
                    return (
                         <section key="experience" className="mb-5">
                              <SectionTitle>
                                   <span className=' pb-px pl-1  border-l-2'
                                        style={{ 
                                             borderColor: 'var(--doc-color-border)'
                                        }} 
                                   >
                                        Expérience professionnelle et Stages
                                   </span>
                                   
                              </SectionTitle>
                              <div className="flex flex-col gap-4">
                              {experiences.map((exp) => (
                                   <div key={exp.id}>
                                        <RowHeader
                                             title={exp.title}
                                             meta={formatRange(exp.startDate, exp.endDate, exp.isCurrent)}
                                             subtitle={exp.company}
                                             location={exp.location}
                                        />
                                        <Bullets items={bulletsFromDescription(exp.description)} />
                                   </div>
                              ))}
                              </div>
                         </section>
                    )
               }

               case 'education': {
                    if (!educations.length && educations.some((ed)=> !ed.isCertification)) return null
                    return (
                         <section key="education" className="mb-5">
                              <SectionTitle>
                                   <span className=' pb-px pl-1  border-l-2'
                                        style={{ 
                                             borderColor: 'var(--doc-color-border)'
                                        }} 
                                   >
                                        Formation
                                   </span>
                              </SectionTitle>
                              <div className="flex flex-col gap-3">
                                   {educations.filter((ed)=> !ed.isCertification).map((edu) => (
                                        <RowHeader
                                             key={edu.id}
                                             title={edu.degree}
                                             meta={formatRange(edu.startDate, edu.endDate, edu.isCurrent)}
                                             subtitle={`${edu.school}${edu.isCertification ? ' · Certification' : ''}`}
                                        />
                                   ))}
                              </div>
                         </section>
                    )
               }

               case 'awards': {
                    if (!awards.length) return null
                    return (
                         <section key="awards" className="mb-5">
                              <SectionTitle>
                                   <span className=' pb-px pl-1  border-l-2'
                                        style={{ 
                                             borderColor: 'var(--doc-color-border)'
                                        }} 
                                   >
                                        Distinctions et certifications
                                   </span>
                              </SectionTitle>
                              <div className="flex flex-col gap-2 mb-3">
                                   {awards.map((award) => (
                                        <div key={award.id}>
                                             <RowHeader
                                                  title={award.title}
                                                  meta={award.obtaining_date ? formatMonthYear(award.obtaining_date) : undefined}
                                                  subtitle={award.issuer}
                                             />
                                             {award.description && (
                                                  <p className="text-[12.5px] leading-snug mt-1" style={{ color: 'var(--doc-color-text)' }}>
                                                       {award.description}
                                                  </p>
                                             )}
                                        </div>
                                   ))}
                              </div>
                              <div className="flex flex-col gap-2">
                                   {educations.filter((ed)=> ed.isCertification).map((edu) => (
                                        <RowHeader
                                             key={edu.id}
                                             title={edu.school}
                                             meta={formatRange(edu.startDate, edu.endDate, edu.isCurrent)}
                                             subtitle={`${edu.isCertification ? 'Certification · ' : ''}${edu.degree}`}
                                        />
                                   ))}
                              </div>
                         </section>
                    )
               }

               case 'leadership': {
                    if (!engagements.length) return null
                    return (
                         <section key="leadership" className="mb-5">
                              <SectionTitle>
                                   <span className=' pb-px pl-1  border-l-2'
                                        style={{ 
                                             borderColor: 'var(--doc-color-border)'
                                        }} 
                                   >
                                        Engagements et leadership
                                   </span>
                              </SectionTitle>
                              <div className="flex flex-col gap-4">
                              {engagements.map((eng) => (
                                   <div key={eng.id}>
                                   <RowHeader
                                        title={eng.role ? `${eng.title} — ${eng.role}` : eng.title}
                                        meta={formatRange(eng.startDate, eng.endDate, eng.isOngoing)}
                                        subtitle={eng.organization}
                                   />
                                   <Bullets items={bulletsFromDescription(eng.description)} />
                                   </div>
                              ))}
                              </div>
                         </section>
                    )
               }

               case 'skills': {
                    if (!skills.length) return null
                    return (
                         <section key="skills" className="mb-5">
                              <SectionTitle>
                                   <span className=' pb-px pl-1  border-l-2'
                                        style={{ 
                                             borderColor: 'var(--doc-color-border)'
                                        }} 
                                   >
                                        Compétences et Qualités
                                   </span>                                   
                              </SectionTitle>
                              <div className="flex flex-col gap-1.5">
                                   {skills.filter((s) => s.type === "hard").map(({id, name, type, level, features}, idx) => (
                                        <div key={id} className="flex flex-wrap gap-x-2 text-[12.5px]">
                                             <span className="font-semibold shrink-0" style={{ color: 'var(--doc-color-heading)' }}>
                                                  {name} :
                                             </span>
                                             <span style={{ color: 'var(--doc-color-text)' }}>
                                                  {features?.split(",").map((item) => item).join(', ')}
                                             </span>
                                        </div>
                                   ))}
                              </div>
                              <div className="flex justify-start items-center gap-1.5 text-[12.5px] ">
                                   {skills && skills.some((s) => s.type !== "hard") && 
                                        <span className="font-semibold shrink-0" style={{ color: 'var(--doc-color-heading)' }}>
                                             Qualités :
                                        </span>
                                   }
                                   {skills.filter((s) => s.type !== "hard").map(({id, name, type, level, features}, idx) => (
                                        <div key={id} className="flex flex-wrap gap-x-2 text-[12.5px]">
                                             <span style={{ color: 'var(--doc-color-text)' }}>
                                                  {features?.split(",").map((item) => item).join(', ')}
                                             </span>
                                        </div>
                                   ))}
                              </div>
                         </section>
                    )
               }

               case 'interests': {
                    if (!interests.length) return null
                    return (
                         <section key="interests" className="mb-5">
                              <SectionTitle>Centres d'intérêt</SectionTitle>
                              <p className="text-[12.5px]" style={{ color: 'var(--doc-color-text)' }}>
                                   {interests.join('  ,  ')}
                              </p>
                         </section>
                    )
               }

               case 'projects': {
                    if (!projects.length) return null
                    return (
                         <section key="projects" className="mb-5">
                              <SectionTitle>Projets</SectionTitle>
                              <div className="flex flex-col gap-3">
                                   {projects.map((proj) => (
                                        <div key={proj.id}>
                                             <h3 className="text-[13px] font-semibold" style={{ color: 'var(--doc-color-heading)' }}>
                                                  {proj.title}
                                                  {proj.url && (
                                                       <span className="font-normal text-[11px] underline underline-offset-2 ml-2" style={{ color: 'var(--doc-color-link)' }}>
                                                       {proj.url}
                                                       </span>
                                                  )}
                                             </h3>
                                             <Bullets items={bulletsFromDescription(proj.description)} />
                                        </div>
                                   ))}
                              </div>
                         </section>
                    )
               }

               case 'references': {
                    if (!reference.length) return null
                    return (
                         <section key="references" className="mb-5">
                              <SectionTitle>Références</SectionTitle>
                              <div className="flex flex-col gap-2.5">
                                   {reference.map((ref) => (
                                        <div key={ref.id} className="text-[12.5px]">
                                        <span className="font-semibold" style={{ color: 'var(--doc-color-heading)' }}>
                                             {ref.name}
                                        </span>
                                        {ref.title && (
                                             <span style={{ color: 'var(--doc-color-text-muted)' }}> — {ref.title}</span>
                                        )}
                                        {ref.structure && (
                                             <span style={{ color: 'var(--doc-color-text-muted)' }}> · {ref.structure}</span>
                                        )}
                                        {ref.contact && (
                                             <span style={{ color: 'var(--doc-color-text-muted)' }}> · {ref.contact}</span>
                                        )}
                                        </div>
                                   ))}
                              </div>
                         </section>
                    )
               }

               default:
                    return null
          }
     }

     return (
          <div
               ref={ref}
               // data-color-theme={data.colorTheme ?? "ocean-blue"}
               data-color-theme={"ocean-blue"}
               className=" w-[90vw] max-w-[820px] mx-auto flex flex-col px-8 py-8"
               style={{
                    backgroundColor: 'var(--doc-color-bg)',
                    color: 'var(--doc-color-text)',
                    fontFamily: 'var(--doc-font-body)',
               }}
          >
               {SECTION_ORDER.map((key) => renderSection(key))}
          </div>
     )
}

export default MinimalResume