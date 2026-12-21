"use client";

import React from "react";
import MouseHalo from "../components/MouseHalo";
import SideBar from "../components/SideBar";
import { ArrowUpRightFromSquare, Brush, Compass, Heart, LayoutTemplate, LibraryBig, Loader2, Search } from "lucide-react";
import TextReveal from "../components/TextReveal";
import { useAuth } from "@/hooks/useAuth";
import { getColorTheme, getTemplate } from "@/utils/styles";
import { toast } from "react-toastify";
import { ResumeIcon } from "../components/ResumeIcon";
import { HollowDiscIcon } from "../components/HollowDiscIcon";

const page = () => {
     const { user, isAuthenticated, isLoading, role } = useAuth();
     const [filteredRessources, setFilteredRessources] = React.useState<Record<string, any>[]>([]);
     const [template, setTemplate] = React.useState<Record<string, any>[]>([]);
     const [colorTheme, setColorTheme] = React.useState<Record<string, any>[]>([]);
     const getTemplateColorTheme = async () => {
          const respTemplate = await getTemplate();
          setTemplate(respTemplate);
          const respColorTheme = await getColorTheme();
          setColorTheme(respColorTheme);
          return {respTemplate:respTemplate, respColorTheme:respColorTheme}
     };

     const [filter, setFilter] = React.useState<string>("all");
     const [search, setSearch] = React.useState<string>("");
     const [loading, setLoading] = React.useState<boolean>(false);

     const handleSearch = (search:string, isTag?:boolean) => {
          setLoading(true);
          const rs = [
               ...(template || []),
               ...(colorTheme || [])
          ].sort((a, b) => new Date(b?.updated_at).getTime() - new Date(a?.updated_at).getTime());

          if (search) {
               if (!isTag) {                   
                    setFilteredRessources([...rs.filter((r:Record<string, any>)=> 
                         r.name.toLowerCase().includes(search.toLocaleLowerCase()) 
                    )]);
               } else {
                    switch (search) {
                         case "theme":
                              setFilteredRessources([...colorTheme])
                              break;
                    
                         case "template":
                              setFilteredRessources([...template])
                              break;
                    }
               }
          } else if (user?.id)  {
               setFilteredRessources(rs);  // Recharger si recherche vide
          }
          setLoading(false);
     };

     React.useEffect(() => {          
          if (!user?.id) return;

          const load_data = async () => {
               setLoading(true);
               try {
                    const [colorThemestemplatesData
                    ] = await Promise.all([
                         getTemplateColorTheme()
                    ]);
                    const rs = [
                         ...(colorThemestemplatesData.respColorTheme || []),
                         ...(colorThemestemplatesData.respTemplate || [])
                    ].sort((a, b) => new Date(b?.updated_at).getTime() - new Date(a?.updated_at).getTime());
                    
                    setFilteredRessources(rs)

               } catch (error) {
                    toast.error("Erreur de chargement initial");
                    console.error("Erreur de chargement initial :", error);
               } finally {
                    setLoading(false);
               }
          };

          load_data();
     },[user?.id]);

     if (loading || isLoading) {
          return (
               <div className=' w-full h-[100vh] flex justify-center items-center p-2 ' >
                    <Loader2 size={36} strokeWidth={2} className=' text-krono-amber-400/90 animate-spin transition-all duration-300 ease ' />
               </div>
          )
     }

     return (
          <MouseHalo opacity={0.055} diameter={125} >
               <div className='theme_1 relative w-full flex flex-row items-stretch gap-0 bgkrono-1000 min-hscreen '>
                    {/* Sidebar */}
                    <SideBar 
                         currentSection={"marketplace"} 
                         ContainerClassName=" z-20"
                         SBclassName='' 
                    />  

                    <div className=' w-full h-screen flex flex-col justify-start items-center gap-10 min-[485px]:max-[960px]:p-4 p-3 text-gray-50/90 textkrono-10 font-dm_sans overflow-auto scroll-auto  ' >
                         <div className=" shrink-0 w-full flex flex-col justify-start items-start gap-5 pt-5 " >
                              <div className=" w-full flex justify-center items-center " >
                                   <div className=" wfull flex justify-center items-center gap-2 p-2 border-[1.3px] border-krono-gray-500/80 rounded-full hover:-rotate-6 transition-all duration-300 ease " >
                                        <div><LibraryBig size={20} strokeWidth={2} className=" text-krono-emerald-500 " /></div>
                                        Bibliothèque de ressources
                                   </div>
                              </div>

                              <div className=" w-full flex max-[850px]:flex-col justify-center items-center text-5xl max-md:text-[44px] font-bold font-bricolage_grotesque " >
                                   <TextReveal
                                        text="L'arsenal du "
                                        className='text-center text-[50px] max-md:text-5xl'
                                        thr={1}
                                        delay={45}
                                   />
                                   <TextReveal
                                        text="professionnel"
                                        className='text-center '
                                        charClassName='bg-linear-to-r from-krono-emerald-600 to-krono-emerald-500 bg-clip-text text-transparent '
                                        thr={1}
                                        delay={45}
                                        animeDelay={400}
                                   />
                              </div>

                              <div className=" w-full text-center text-[18px] text-krono-gray-500/90 font-medium " >
                                   Découvrez une curation d'outils haut de gamme pour structurer votre présence. 
                                   Des templates de CV à l'intelligence artificielle, tout est pensé pour s'intégrer naturellement à votre espace Kröno.
                              </div>
                         </div>

                         <div className=' w-full flex flex-col justify-start items-center gap-5 mt-6 text-[14px] p-1.5 bg-krono-navy-700/35 border-[1.3px] border-krono-navy-700/90 rounded-xl ' >
                              <div className=" w-full flex justify-start items-start gap-3 py-2 py-1 overflow-auto scroll-auto snap-x snap-mandatory " >
                                   <button type="button"
                                        className={` flex justify-center items-center gap-2 text-center text-[16px] text-nowrap border-[1.3px] font-medium ${filter === "all" ? "text-krono-navy-800/80 bg-krono-white/90" : "text-krono-gray-500 hover:text-krono-white/90 bg-krono-navy-700/70 border-krono-navy-700/90"} px-2 py-1 font-medium rounded-full cursor-pointer `}
                                        onClick={()=>{
                                             setFilter("all");
                                             const rs = [
                                                  ...(template || []),
                                                  ...(colorTheme || [])
                                             ].sort((a, b) => new Date(b?.updated_at).getTime() - new Date(a?.updated_at).getTime());
                                             setFilteredRessources([...rs])
                                        }}
                                   >
                                        <div className={` ${filter === "all" ? "" : "text-krono-white/90"} `} ><Compass size={18} strokeWidth={1.5} /></div>
                                        Tout explorer
                                   </button>

                                   <button type="button"
                                        className={` flex justify-center items-center gap-2 text-center text-[16px] text-nowrap border-[1.3px] font-medium ${filter === "template" ? "text-krono-navy-800/80 bg-krono-white/90" : "text-krono-gray-500 hover:text-krono-white/90 bg-krono-navy-700/70 border-krono-navy-700/90"} px-2 py-1 font-medium rounded-full cursor-pointer `}
                                        onClick={()=>{
                                             setFilter("template");
                                             handleSearch("template", true)
                                        }}
                                   >
                                        <div className={` ${filter === "template" ? "" : "text-krono-blue-500"} `} ><LayoutTemplate size={18} strokeWidth={2} /></div>
                                        Modèles
                                   </button>

                                   <button type="button"
                                        className={` flex justify-center items-center gap-2 text-center text-[16px] text-nowrap border-[1.3px] font-medium ${filter === "theme" ? "text-krono-navy-800/80 bg-krono-white/90" : "text-krono-gray-500 hover:text-krono-white/90 bg-krono-navy-700/70 border-krono-navy-700/90"} px-2 py-1 font-medium rounded-full cursor-pointer `}
                                        onClick={()=>{
                                             setFilter("theme");
                                             handleSearch("theme", true)
                                        }}
                                   >
                                        <div className={` ${filter === "theme" ? "" : "text-krono-amber-400/90"} `} ><Brush size={18} strokeWidth={2} /></div>
                                        Thèmes couleur
                                   </button>
                              </div>
                         
                              <div className=' shrink-0 w-full flex flex-row justify-center items-center gap-3 '>
                                   <label htmlFor='search' 
                                        className=' w-[20rem] max-md:w-full flex flex-row justify-start items-center bg-krono-navy-1000/60 krono-navy-800/83 p-2 rounded-lg border-[1.3px] border-krono-navy-700/90 gap-3 ' >
                                        <Search size={16} strokeWidth={2} />
                                        <input 
                                             type="search" 
                                             name="text" 
                                             id="search"
                                             placeholder='Rechercher une candidature... '
                                             className=' w-full border-none outline-0 focus:outline-0 text-[15px] font-medium  '
                                             value={search}
                                             onChange={(e)=>{
                                                  if (loading) return;
                                                  setSearch(e.target.value);
                                                  handleSearch(e.target.value);
                                             }} 
                                             onKeyPress={(e) => {
                                                  if (e.key === "Enter") {
                                                       e.preventDefault();
                                                       if (loading) return;
                                                       setSearch(search);
                                                       handleSearch(search);
                                                  }
                                             }}
                                             disabled={loading}
                                        />
                                   </label>
                              </div>

                              <div className=' w-[90%] max-[1080px]:w-full grid grid-cols-3 min-[485px]:max-[1250px]:grid-cols-2 max-[485px]:grid-cols-1 gap-5 p-2.5 mt-3 text-[14px] ' >
                                   {filteredRessources.length > 0 && filteredRessources.map((r) => {
                                        if (r.type) {
                                             return (
                                                  <div key={`${r.created_at}µ${r.updated_at}`} className=" group/icon shrink-0 w-full h-82 max-md:w-full max-md:h-90 maxmd: flex flex-col justify-start items-start rounded-xl bg-krono-indigo-900 " >
                                                       <div className=" isolate relative w-full h-[45%] flex justify-between items-start rounded-t-xl bg-linear-to-br from-55% from-krono-blue-500/30 to70% to-krono-blue-700/10 backdropblur-[2px] p-2 " >
                                                            <div className={` flex justify-center items-center gap-1 px-2 p-1 bg-krono-navy-800/60 backdrop-blur-[1px] rounded-full text-blue-400 text-[15px] `} >
                                                                 <div className="" ><LayoutTemplate size={18} strokeWidth={2} /></div>
                                                                 Modèle {r.type === "resume" ? "CV" : r.type === "portfolio" ? "Portfolio" : "CV & Portfolio"}
                                                            </div>

                                                            <button type="button" className=" flex justify-center items-center group/heart w-9 h-9 p-1.5 rounded-full text-krono-white/90 hover:text-krono-red-500/90 bg-krono-navy-800/35 hover:bg-krono-white/20 cursor-pointer transition-all duration-300 ease " >
                                                                 <Heart size={22} strokeWidth={2} className=" group-hover/heart:scale-105 group-active/heart:scale-95 transition-all duration-300 ease " />
                                                            </button>

                                                            <ResumeIcon
                                                                 className=" absolute bottom-2.5 right-1/2 translate-x-1/2 -rotate-10 group-focus/icon:rotate-0 group-hover/icon:rotate-0 group-active/icon:rotate-0 group-hover/icon:border-solid border-dashed transition-all duration-300 ease " 
                                                            />
                                                       </div>

                                                       <div className={` w-full h-[55%] flex flex-col gap-4 p-2 bg-krono-navy-700/25 backdrop-blur-[2px] `} >
                                                            <div>
                                                                 <div className={` text-[18px] font-medium`} >
                                                                      {r.name}
                                                                 </div>
                                                                 <div className=" text-[13px] text-krono-gray-500/90 " >
                                                                      par Kröno Officiel
                                                                 </div>
                                                            </div>
                                                            
                                                            <div className={` text-krono-gray-500 text-[16px] `} >
                                                                 {r.description || "Conçu pour maximiser la lisibilité des stacks techniques et des KPIs."}
                                                            </div>

                                                            <div className=' h-[1.3px] w-full bg-krono-navy-700/90 ' />
                                                       </div>     

                                                       <div className=" w-full flex justify-end items-center gap-3 p-2 bg-krono-navy-700/25 backdrop-blur-[2px] rounded-b-xl " >
                                                            <div className=' rounded-lg p-1.5 bg-krono-navy-700/35 border-krono-navy-700/90 border-[1.3px] cursor-pointer hover:-translate-y-1 button transition-all duration-300 ease ' >
                                                                 <ArrowUpRightFromSquare size={18} strokeWidth={1.5} />
                                                            </div>
                                                       </div>                                                                           
                                                  </div> 
                                             )
                                        }

                                        return (   
                                             <div key={`${r.created_at}µ${r.updated_at}`} className=" group/icon shrink-0 w-full h-82 max-md:w-full max-md:h-90 maxmd: flex flex-col justify-start items-start rounded-xl bg-krono-indigo-900 " >
                                                  <div className=" isolate relative w-full h-[45%] flex justify-between items-start rounded-t-xl bg-linear-to-br from-55% from-krono-blue-500/30 to70% to-krono-blue-700/10 backdropblur-[2px] p-2 " >
                                                       <div className={` flex justify-center items-center gap-1 px-2 p-1 bg-krono-navy-800/60 backdrop-blur-[1px] rounded-full text-krono-amber-400/75 text-[15px] `} >
                                                            <div className="" ><Brush size={18} strokeWidth={2} /></div>
                                                            Thème
                                                       </div>

                                                       <button type="button" className=" flex justify-center items-center group/heart w-9 h-9 p-1.5 rounded-full text-krono-white/90 hover:text-krono-red-500/90 bg-krono-navy-800/35 hover:bg-krono-white/20 cursor-pointer transition-all duration-300 ease " >
                                                            <Heart size={22} strokeWidth={2} className=" group-hover/heart:scale-105 group-active/heart:scale-95 transition-all duration-300 ease " />
                                                       </button>

                                                       <HollowDiscIcon
                                                            className=" absolute bottom-2.5 right-1/2 translate-x-1/2 -rotate-45 group-focus/icon:rotate-0 group-hover/icon:rotate-0 group-active/icon:rotate-0 transition-all duration-300 ease " 
                                                       />
                                                  </div>

                                                  <div className={` w-full h-[55%] flex flex-col gap-4 p-2 bg-krono-navy-700/25 backdrop-blur-[2px] `} >
                                                       <div>
                                                            <div className={` text-[18px] font-medium`} >
                                                                 {r.name || "Onyx Glass"}
                                                            </div>
                                                            <div className=" text-[13px] text-krono-gray-500/90 " >
                                                                 par Kröno Officiel
                                                            </div>
                                                       </div>
                                                       
                                                       <div className={` text-krono-gray-500 text-[16px] `} >
                                                            {r.description || "Un thème sombre profond avec des transparences glacées pour portfolios."}
                                                       </div>

                                                       <div className=' h-[1.3px] w-full bg-krono-navy-700/90 ' />
                                                  </div>     

                                                  <div className=" w-full flex justify-end items-center gap-3 p-2 bg-krono-navy-700/25 backdrop-blur-[2px] rounded-b-xl " >
                                                       <div className=' rounded-lg p-1.5 bg-krono-navy-700/35 border-krono-navy-700/90 border-[1.3px] cursor-pointer hover:-translate-y-1 button transition-all duration-300 ease ' >
                                                            <ArrowUpRightFromSquare size={18} strokeWidth={1.5} />
                                                       </div>
                                                  </div>                                                                           
                                             </div>
                                        )
                                   })}
                        

                              </div>
                         </div>
                    </div>
               </div>
          </MouseHalo>
     );
};

export default page;
