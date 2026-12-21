import react from "react"

export const ResumeIcon = ({className}:{className?:string}) =>{
     return (
          <div className={` ${className || ""} w-19 h-25 flex flex-col gap-2 p-1.5 rounded-lg backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/80 -z-30 overflow-hidden `} >
               <div className=" slide-top h-4 w-1/2 rounded-full bg-krono-gray-500/90 backdrop-blur-[3px] " />
               <div className=" slide-top h-2 w-full rounded-full bg-krono-gray-500/70 backdrop-blur-[2px] " />
               <div className=" slide-top h-2 w-3/4 rounded-full bg-krono-gray-500/70 backdrop-blur-[2px] " />

               <div className=" slide-top mt-auto w-full h-2/5 rounded-lg bg-krono-gray-500/80 backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/80 " />
          </div>
     )
};