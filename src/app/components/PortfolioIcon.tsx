import React from 'react'

const PortfolioIcon = ({className}:{className?:string}) => {
     return (
          <div className={` ${className || ""} w-19 h-25 flex flex-col gap-1.5 p-1 rounded-lg backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/80 -z-30 overflow-hidden `} >
               <div className=" slide-top h-1/4 w-full rounded-sm bg-krono-gray-500/90 backdrop-blur-[3px] " />
               
               <div className=' w-full h-1/4 flex flex-row justify-between items-center gap-1 ' >
                    <div className=" slide-into-right h-full w-1/4 rounded-sm bg-krono-gray-500/70 backdrop-blur-[2px] " />
                    <div className=" translatex-3 slide-left h-full w-3/5 rounded-sm bg-krono-gray-500/70 backdrop-blur-[2px] " />
               </div>               

               <div className=' slide-top w-full h-[18%] flex flex-row justify-between items-center gap-1 ' >
                    <div className=" w-1/2 h-full rounded-full bg-krono-gray-500/80 backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/80 " />
                    <div className=" w-1/2 h-full rounded-full bg-krono-gray-500/80 backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/80 " />
               </div>

               <div className=" slide-top mt-auto w-full h-[25%] rounded-sm bg-krono-gray-500/80 backdrop-blur-[2px] border-[1.3px] border-krono-gray-500/80 " />
          </div>
     )
}

export default PortfolioIcon
