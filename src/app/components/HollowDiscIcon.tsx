import react from "react"

export const HollowDiscIcon = ({className}:{className?:string}) =>{
     return (
          <div className={` ${className || ""} w-20 h-20 flex flex-col justify-center items-center p-2 rounded-full bg-linear-to-bl from-30% from-krono-navy-800/40 to-krono-gray-500/70 backdrop-blur-[1px] border-[1.3px] border-krono-gray-500/80 -z-30 `} >
               <div className=" h-10 w-10 rounded-full bg-krono-navy-800/60 backdrop-blur-[2px] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.3),inset_0_-1.5px_2px_rgba(0,0,0,0.45)] " />
          </div>
     )
};