import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, FileText, Globe, Layers3, Lock, Palette, ShieldCheck, Sparkles } from "lucide-react";
import Wrapper from "../components/Wrapper";
import Modal from "../components/Modal";
import SignInUp from "../components/SignInOrUp";
import TextReveal from "../components/TextReveal";
import ContactModal from "../components/ContactModal";

export const metadata: Metadata = {
     title: "À propos — Kröno",
     description: "Kröno réunit votre CV, votre portfolio, vos projets et vos candidatures pour construire votre identité professionnelle.",
};

const STATS = [
     { value: "2", label: "modèles de CV prêts à l'emploi" },
     { value: "3", label: "palettes de couleurs à choisir" },
     { value: "100 %", label: "lisible par les robots de recrutement" },
     { value: "1", label: "lien pour tout partager" },
];

const PILLARS = [
     "Clarté : chaque page va à l'essentiel, ce que vous avez fait et ce que vous savez faire.",
     "Contrôle : vous savez ce qui est public, et vous pouvez modifier ou supprimer à tout moment.",
     "Évolution : votre espace grandit avec vous, nouveau projet après nouveau projet.",
];

const PRODUCT_CARDS = [
     {
          title: "Un CV lisible par les humains et par les ATS",
          text: "Une colonne, du texte réel, pas de tableau ni d'icône décorative. Les recruteurs lisent vite. Les logiciels de tri aussi.",
          icon: FileText,
          accent: "bg-krono-emerald-500",
          span: "md:col-span-2",
     },
     {
          title: "Un portfolio en ligne",
          text: "Votre travail reste accessible 24h/24, sur téléphone comme sur ordinateur.",
          icon: Globe,
          accent: "bg-krono-blue-500",
          span: "",
     },
     {
          title: "Des modèles et des thèmes",
          text: "Choisissez un modèle et une palette. Votre identité reste cohérente partout.",
          icon: Palette,
          accent: "bg-krono-violet-500",
          span: "",
     },
     {
          title: "Vos données restent les vôtres",
          text: "Vous décidez de ce qui est public. La suppression de votre compte efface vos contenus.",
          icon: Lock,
          accent: "bg-krono-rose-500",
          span: "md:col-span-2",
     },
];

const VALUES = [
     {
          number: "01",
          title: "Le contenu avant le décor",
          text: "Un beau modèle ne vaut rien sans un parcours clair. Kröno met d'abord en avant vos expériences, vos projets et vos compétences.",
     },
     {
          number: "02",
          title: "Simple par défaut",
          text: "Pas de réglage inutile ni de jargon. Vous créez votre compte, vous remplissez, vous partagez. Le reste est déjà prêt.",
     },
     {
          number: "03",
          title: "Transparent sur les données",
          text: "Des textes courts et lisibles, un consentement daté et un historique consultable. Vous savez toujours ce que vous avez accepté.",
     },
];

const TIMELINE = [
     {
          step: "Le constat",
          title: "Un CV ne suffit plus",
          text: "Les recruteurs regardent le parcours, les projets et la façon de présenter le travail. Les outils existants restent rigides ou compliqués.",
     },
     {
          step: "La réponse",
          title: "Un espace, une identité",
          text: "Kröno réunit CV, portfolio et projets dans un seul endroit. Un compte, un lien, un rendu propre sur tous les écrans.",
     },
     {
          step: "Aujourd'hui",
          title: "Un produit qui s'affine",
          text: "Modèles, thèmes, export PDF et suivi des candidatures : chaque fonctionnalité sert la même idée, présenter votre travail simplement.",
     },
];

export default function AboutPage() {
     return (
          <Wrapper>
               <main className="relative isolate w-full flex flex-col items-center overflow-hidden text-krono-gray-200/90">
                    {/* Grille et halos de fond */}
                    <div className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#5562702e_1px,transparent_1px),linear-gradient(to_bottom,#5562702e_1.3px,transparent_1.3px)] bg-size-[56px_56px] mask-[radial-gradient(ellipse_55%_75%_at_50%_0%,#000_85%,transparent_100%)] -z-10" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[55%] max-md:w-[95%] h-105 rounded-full blur-[32px] opacity-30 -z-10 bg-radial from-krono-emerald-500 to-transparent" />

                    {/* ── Hero ─────────────────────────────────── */}
                    <section className="w-full max-w-5xl flex flex-col items-center text-center gap-5 px-4 pt-14 pb-12">
                         <div className="flex flex-row justify-center items-center gap-1.5 text-[14px] rounded-2xl p-1 px-3 bg-krono-emerald-600/35 border border-krono-emerald-500/25">
                              <Sparkles size={16} strokeWidth={2} className="text-krono-amber-400" />
                              <span>À propos de Kröno</span>
                         </div>

                         <h1 className="flex flex-col justify-center items-center gap-1 text-6xl max-[565px]:text-4xl font-bold text-krono-white font-bricolage_grotesque">
                              <span>Votre travail mérite</span>
                              <TextReveal
                                   text="une vraie vitrine."
                                   className="text-center"
                                   charClassName="bg-linear-to-r from-krono-emerald-600 to-krono-emerald-500 bg-clip-text text-transparent"
                                   thr={1}
                              />
                         </h1>

                         <p className="max-w-2xl text-[17px] leading-relaxed text-krono-gray-200">
                              Kröno réunit votre CV, votre portfolio, vos projets et vos candidatures dans un seul espace.
                              Simple à remplir, beau à consulter, lisible par les recruteurs comme par les outils de tri.
                         </p>

                         <div className="flex flex-row max-[485px]:flex-col justify-center items-center gap-3 mt-1">
                              <Modal
                                   buttonClassName=''
                                   buttonContent={
                                        <button className=" get-started group/get-started active:translate-y-px shadow-md active:shadow-none shadow-black/15 flex flex-row justify-center items-center gap-0.5 p-2 px-3 border-[1.5px] text-krono-white hover:text-white rounded-xl cursor-pointer transition-all duration-300 ease-in-out">
                                             <div>Créer mon compte</div>
                                             <ArrowRight size={20} strokeWidth={2} className=' group-hover/get-started:translate-x-2 transition-all duration-300 ease-cubic-bezier ' />
                                        </button>
                                   }
                              >
                                   <SignInUp isSignInExternal={false} />
                              </Modal>

                              <ContactModal
                                   buttonClassName=''
                                   buttonContent={
                                        <button className="p-2 px-3 rounded-xl bg-krono-white/6 border-[1.3px] border-krono-white/15 hover:border-krono-amber-400 hover:scale-102 cursor-pointer transition-all duration-300 ease-in-out">
                                             Nous écrire
                                        </button>
                                   }
                              />
                         </div>
                    </section>

                    {/* ── Chiffres clés ────────────────────────── */}
                    <section className="w-full max-w-5xl px-4 pb-16">
                         <div className="grid grid-cols-4 max-md:grid-cols-2 gap-3">
                              {STATS.map((stat) => (
                                   <div
                                        key={stat.label}
                                        className="flex flex-col gap-1 p-4 rounded-2xl border border-krono-navy-700 bg-krono-indigo-900/60 backdrop-blur-sm"
                                   >
                                        <div className="text-4xl max-[485px]:text-3xl font-bold font-bricolage_grotesque text-krono-white">
                                             {stat.value}
                                        </div>
                                        <div className="text-[14px] leading-snug text-krono-gray-200/75">
                                             {stat.label}
                                        </div>
                                   </div>
                              ))}
                         </div>
                    </section>

                    {/* ── Mission ──────────────────────────────── */}
                    <section className="w-full max-w-5xl px-4 py-12 border-t border-krono-navy-700/70">
                         <div className="grid grid-cols-12 max-md:grid-cols-1 gap-8">
                              <div className="col-span-5 flex flex-col gap-3">
                                   <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-krono-emerald-500">
                                        Notre mission
                                   </span>
                                   <h2 className="text-4xl max-[485px]:text-3xl font-bold font-bricolage_grotesque text-krono-white leading-tight">
                                        Réduire la distance entre votre travail et la bonne opportunité.
                                   </h2>
                              </div>

                              <div className="col-span-7 flex flex-col gap-4">
                                   <p className="text-[16px] leading-relaxed text-krono-gray-200">
                                        Trouver un emploi ou un client ne devrait pas dépendre de la qualité de son CV.
                                        Nous construisons un outil qui met votre parcours en valeur sans vous demander de devenir designer.
                                   </p>
                                   <p className="text-[16px] leading-relaxed text-krono-gray-200/80">
                                        Kröno s&apos;adresse aux étudiants, aux indépendants et aux professionnels en mouvement.
                                        Le même espace sert à candidater, à présenter un projet et à partager un lien en un instant.
                                   </p>

                                   <ul className="flex flex-col gap-2.5 mt-2">
                                        {PILLARS.map((pillar) => (
                                             <li key={pillar} className="flex flex-row items-start gap-2.5 text-[15px] text-krono-gray-200">
                                                  <span className="mt-0.5 shrink-0 p-1 rounded-lg bg-krono-emerald-500/20 text-krono-emerald-500">
                                                       <Check size={15} strokeWidth={2.5} />
                                                  </span>
                                                  <span>{pillar}</span>
                                             </li>
                                        ))}
                                   </ul>
                              </div>
                         </div>
                    </section>

                    {/* ── Produit ──────────────────────────────── */}
                    <section className="relative w-full flex justify-center py-16 border-t border-krono-navy-700/70">
                         <div className="w-full max-w-5xl px-4 flex flex-col gap-8">
                              <div className="flex flex-col gap-2 max-w-2xl">
                                   <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-krono-blue-500">
                                        Le produit
                                   </span>
                                   <h2 className="text-4xl max-[485px]:text-3xl font-bold font-bricolage_grotesque text-krono-white">
                                        Tout pour se présenter. Rien de superflu.
                                   </h2>
                              </div>

                              <div className="grid grid-cols-3 max-md:grid-cols-1 gap-4">
                                   {PRODUCT_CARDS.map((card) => {
                                        const Icon = card.icon;
                                        return (
                                             <div
                                                  key={card.title}
                                                  className={`group flex flex-col justify-start items-start gap-4 p-5 rounded-2xl border border-krono-navy-700 bg-krono-indigo-900/70 hover:border-krono-navy-500 hover:bg-krono-indigo-900 transition-all duration-300 ease ${card.span}`}
                                             >
                                                  <div className={`${card.accent} rounded-xl p-2 text-krono-white group-hover:rotate-6 transition-transform duration-300`}>
                                                       <Icon size={24} strokeWidth={2} />
                                                  </div>
                                                  <h3 className="text-[18px] font-medium text-krono-white">{card.title}</h3>
                                                  <p className="text-[15px] leading-relaxed text-krono-gray-200">{card.text}</p>
                                             </div>
                                        );
                                   })}
                              </div>

                              <Link
                                   href="/#features"
                                   className="w-fit flex flex-row items-center gap-1.5 text-[15px] text-krono-blue-500 hover:text-krono-blue-500/80 transition-colors"
                              >
                                   Voir toutes les fonctionnalités
                                   <ArrowUpRight size={17} strokeWidth={2} />
                              </Link>
                         </div>
                         <div className="absolute inset-0 h-full w-full bg-[repeating-linear-gradient(-50deg,#5562702a_0px,#5562702a_1.6px,transparent_1.6px,transparent_40px)] -z-10" />
                    </section>

                    {/* ── Valeurs ──────────────────────────────── */}
                    <section className="w-full max-w-5xl px-4 py-16 border-t border-krono-navy-700/70">
                         <div className="flex flex-col gap-2 mb-8">
                              <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-krono-rose-500">
                                   Ce en quoi nous croyons
                              </span>
                              <h2 className="text-4xl max-[485px]:text-3xl font-bold font-bricolage_grotesque text-krono-white">
                                   Trois principes, chaque jour.
                              </h2>
                         </div>

                         <div className="flex flex-col">
                              {VALUES.map((value) => (
                                   <div
                                        key={value.number}
                                        className="grid grid-cols-12 max-md:grid-cols-1 gap-3 py-6 border-t border-krono-navy-700/70"
                                   >
                                        <div className="col-span-2 text-[15px] font-medium font-bricolage_grotesque text-krono-gray-500">
                                             {value.number}
                                        </div>
                                        <h3 className="col-span-4 max-md:col-span-1 text-[20px] font-medium text-krono-white">
                                             {value.title}
                                        </h3>
                                        <p className="col-span-6 max-md:col-span-1 text-[15px] leading-relaxed text-krono-gray-200/85">
                                             {value.text}
                                        </p>
                                   </div>
                              ))}
                         </div>
                    </section>

                    {/* ── Parcours ─────────────────────────────── */}
                    <section className="relative w-full flex justify-center py-16 border-t border-krono-navy-700/70">
                         <div className="w-full max-w-5xl px-4 flex flex-col gap-8">
                              <div className="flex flex-col gap-2 max-w-2xl">
                                   <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-krono-amber-400">
                                        Notre parcours
                                   </span>
                                   <h2 className="text-4xl max-[485px]:text-3xl font-bold font-bricolage_grotesque text-krono-white">
                                        D&apos;un constat simple à un produit complet.
                                   </h2>
                              </div>

                              <div className="grid grid-cols-3 max-md:grid-cols-1 gap-5">
                                   {TIMELINE.map((item, index) => (
                                        <div key={item.step} className="flex flex-col gap-3 p-5 rounded-2xl border border-krono-navy-700 bg-krono-navy-900/60">
                                             <div className="flex flex-row items-center gap-2 text-[13px] uppercase tracking-[0.14em] text-krono-gray-500">
                                                  <span className="flex justify-center items-center w-7 h-7 rounded-lg bg-krono-amber-400/20 text-krono-amber-400 text-[13px] font-medium">
                                                       {index + 1}
                                                  </span>
                                                  {item.step}
                                             </div>
                                             <h3 className="text-[18px] font-medium text-krono-white">{item.title}</h3>
                                             <p className="text-[15px] leading-relaxed text-krono-gray-200/85">{item.text}</p>
                                        </div>
                                   ))}
                              </div>
                         </div>
                         <div className="absolute inset-0 h-full w-full bg-[radial-gradient(#5562702e_1.8px,transparent_1.8px)] bg-size-[20px_20px] mask-[radial-gradient(ellipse_55%_95%_at_50%_50%,#000_85%,transparent_100%)] -z-10" />
                    </section>

                    {/* ── Citation ─────────────────────────────── */}
                    <section className="w-full max-w-4xl px-4 py-16 text-center flex flex-col items-center gap-5">
                         <div className="p-2.5 rounded-2xl bg-krono-white/6 border border-krono-white/10 text-krono-emerald-500">
                              <Layers3 size={24} strokeWidth={2} />
                         </div>
                         <p className="text-3xl max-[565px]:text-2xl leading-snug font-medium font-bricolage_grotesque text-krono-white">
                              « Une bonne identité professionnelle ne s&apos;invente pas.{" "}
                              <span className="bg-linear-to-r from-krono-emerald-600 to-krono-emerald-500 bg-clip-text text-transparent">
                                   Elle se met en valeur.
                              </span>{" "}
                              »
                         </p>
                         <span className="text-[14px] text-krono-gray-500">— L&apos;équipe Kröno</span>
                    </section>

                    {/* ── Appel à l'action ─────────────────────── */}
                    <section className="relative w-full max-w-5xl px-4 pb-20">
                         <div className="relative isolate w-full flex flex-col justify-center items-center gap-6 py-12 px-6 text-center rounded-3xl border border-krono-navy-700 bg-krono-indigo-900/75 overflow-hidden">
                              <div className="absolute top-0 left-0 w-full h-full inset-0 bg-linear-to-r from-krono-violet-500 via-krono-emerald-500 to-krono-blue-500 blur-[36px] opacity-15 -z-10" />
                              <div className="absolute inset-0 h-full w-full bg-[radial-gradient(#5562702e_1.8px,transparent_1.8px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_60%_90%_at_50%_50%,#000_88%,transparent_100%)] -z-10" />

                              <div className="flex flex-row justify-center items-center gap-1.5 text-[14px] rounded-2xl p-1 px-3 bg-krono-emerald-600/35 border border-krono-emerald-500/25">
                                   <ShieldCheck size={16} strokeWidth={2} className="text-krono-emerald-500" />
                                   <span>Gratuit pour commencer</span>
                              </div>

                              <h2 className="max-w-2xl text-4xl max-[485px]:text-3xl font-bold font-bricolage_grotesque text-krono-white">
                                   Prêt à construire votre présence professionnelle ?
                              </h2>

                              <p className="max-w-xl text-[16px] text-krono-gray-200">
                                   Créez votre compte en quelques secondes et partagez votre premier lien aujourd&apos;hui.
                              </p>

                              <div className="flex flex-row max-[485px]:flex-col items-center gap-3">
                                   <Modal
                                        buttonClassName=''
                                        buttonContent={
                                             <button className="button active:translate-y-px shadow-md active:shadow-none shadow-black/15 flex flex-row justify-center items-center gap-1 py-2 px-4 hover:scale-102 rounded-xl bg-linear-to-r from-krono-emerald-600 to-krono-emerald-500 text-krono-white cursor-pointer transition-all duration-300">
                                                  <span>Créer mon portfolio maintenant</span>
                                                  <ArrowRight size={19} strokeWidth={2.5} />
                                             </button>
                                        }
                                   >
                                        <SignInUp isSignInExternal={false} />
                                   </Modal>

                                   <ContactModal
                                        buttonClassName=''
                                        buttonContent={
                                             <button className="p-2 px-3 rounded-xl bg-krono-white/6 border-[1.3px] border-krono-white/15 hover:border-krono-amber-400 cursor-pointer transition-all duration-300">
                                                  Une question ? Écrivez-nous
                                             </button>
                                        }
                                   />
                              </div>
                         </div>
                    </section>
               </main>
          </Wrapper>
     );
}
