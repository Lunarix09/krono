import React from 'react'
import {
     Bullets,
     ResumeProps,
     RowHeader,
     SectionTitle,
     bulletsFromDescription,
     formatMonthYear,
     formatRange,
     formatSkillFeatures,
     normalizeThemeSlug,
     splitSkills,
} from './shared'

// ---------- Component ----------

const ModernResume = ({ data, structure, ref }: ResumeProps) => {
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

     const sectionOrder = [...structure] as const
     type SectionKey = typeof sectionOrder[number];

     const socialLinks = Object.entries(profile.social_links || {})
     const schoolEducations = educations.filter((ed) => !ed.isCertification)
     const certEducations = educations.filter((ed) => ed.isCertification)
     const { hardSkills, softSkills } = splitSkills(skills)

     const themeSlug = normalizeThemeSlug(data.colorTheme)

     const renderSection = (key: SectionKey): React.ReactNode => {
          switch (key) {
               case 'profile':
                    return (
                         <header key="profile" className="mb-6">
                              <h1
                                   className="text-[28px] font-bold tracking-tight leading-tight"
                                   style={{ color: 'var(--doc-color-heading)', fontFamily: 'var(--doc-font-heading)' }}
                              >
                                   {profile.firstName} {profile.lastName}
                              </h1>
                              {profile.headline && (
                                   <p className="mt-1 text-[13.5px] font-medium" style={{ color: 'var(--doc-color-primary)' }}>
                                        {profile.headline}
                                   </p>
                              )}
                              {(profile.email || profile.phone || profile.location || profile.website || socialLinks.length > 0) && (
                                   <div
                                        className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-[11.5px]"
                                        style={{ color: 'var(--doc-color-text-muted)' }}
                                   >
                                        {profile.email && <span>{profile.email}</span>}
                                        {profile.phone && <span>{profile.phone}</span>}
                                        {profile.location && <span>{profile.location}</span>}
                                        {profile.website && (
                                             <span style={{ color: 'var(--doc-color-link)' }}>{profile.website}</span>
                                        )}
                                        {socialLinks.map(([label, url]) => url && (
                                             <span key={label}>
                                                  <span className="font-semibold">{label} : </span>
                                                  {url}
                                             </span>
                                        ))}
                                   </div>
                              )}
                              {profile.summary && (
                                   <section className="mt-5">
                                        <SectionTitle>Profil</SectionTitle>
                                        <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--doc-color-text)' }}>
                                             {profile.summary}
                                        </p>
                                   </section>
                              )}
                         </header>
                    )

               case 'experience': {
                    if (!experiences.length) return null
                    return (
                         <section key="experience" className="mb-5">
                              <SectionTitle>Expérience professionnelle</SectionTitle>
                              <div className="flex flex-col gap-3.5">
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
                    if (!schoolEducations.length) return null
                    return (
                         <section key="education" className="mb-5">
                              <SectionTitle>Formation</SectionTitle>
                              <div className="flex flex-col gap-3">
                                   {schoolEducations.map((edu) => (
                                        <RowHeader
                                             key={edu.id}
                                             title={edu.degree}
                                             meta={formatRange(edu.startDate, edu.endDate, edu.isCurrent)}
                                             subtitle={edu.school}
                                        />
                                   ))}
                              </div>
                         </section>
                    )
               }

               case 'awards': {
                    if (!awards.length && !certEducations.length) return null
                    return (
                         <section key="awards" className="mb-5">
                              <SectionTitle>Distinctions et certifications</SectionTitle>
                              <div className="flex flex-col gap-2.5">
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
                                   {certEducations.map((edu) => (
                                        <RowHeader
                                             key={edu.id}
                                             title={edu.school}
                                             meta={formatRange(edu.startDate, edu.endDate, edu.isCurrent)}
                                             subtitle={`Certification · ${edu.degree}`}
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
                              <SectionTitle>Engagements et leadership</SectionTitle>
                              <div className="flex flex-col gap-3.5">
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
                              <SectionTitle>Compétences</SectionTitle>
                              <div className="flex flex-col gap-1.5">
                                   {hardSkills.map((skill) => (
                                        <div key={skill.id} className="flex flex-wrap gap-x-2 text-[12.5px]">
                                             <span className="font-semibold shrink-0" style={{ color: 'var(--doc-color-heading)' }}>
                                                  {skill.name} :
                                             </span>
                                             <span style={{ color: 'var(--doc-color-text)' }}>
                                                  {formatSkillFeatures(skill)}
                                             </span>
                                        </div>
                                   ))}
                                   {softSkills.length > 0 && (
                                        <div className="flex flex-wrap gap-x-2 text-[12.5px]">
                                             <span className="font-semibold shrink-0" style={{ color: 'var(--doc-color-heading)' }}>
                                                  Qualités :
                                             </span>
                                             <span style={{ color: 'var(--doc-color-text)' }}>
                                                  {softSkills.map((skill) => formatSkillFeatures(skill) || skill.name).join(" · ")}
                                             </span>
                                        </div>
                                   )}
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
                                   {interests.join("  ·  ")}
                              </p>
                         </section>
                    )
               }

               case 'projects': {
                    if (!projects.length) return null
                    return (
                         <section key="projects" className="mb-5">
                              <SectionTitle>Projets</SectionTitle>
                              <div className="flex flex-col gap-2.5">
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
                              <div className="flex flex-col gap-2">
                                   {reference.map((ref) => (
                                        <div key={ref.id} className="text-[12.5px]">
                                             <span className="font-semibold" style={{ color: 'var(--doc-color-heading)' }}>
                                                  {ref.name}
                                             </span>
                                             {ref.title && <span style={{ color: 'var(--doc-color-text-muted)' }}> — {ref.title}</span>}
                                             {ref.structure && <span style={{ color: 'var(--doc-color-text-muted)' }}> · {ref.structure}</span>}
                                             {ref.contact && <span style={{ color: 'var(--doc-color-text-muted)' }}> · {ref.contact}</span>}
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
               data-color-theme={themeSlug}
               className="w-[90vw] max-w-[820px] mx-auto flex flex-col px-10 py-10"
               style={{
                    backgroundColor: 'var(--doc-color-bg)',
                    color: 'var(--doc-color-text)',
                    fontFamily: 'var(--doc-font-body)',
               }}
          >
               {sectionOrder.map((key) => renderSection(key))}
          </div>
     )
}

export default ModernResume
