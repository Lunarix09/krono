
import { Copyright } from 'lucide-react';
import React from 'react'
import Modal from './Modal';

const Footer = () => {

     return (
          <div className=' w-full pt-3 pb-4 px-5 flex flex-row max-md:flex-col items-center justify-between text-krono-600 border-t-[1.3px] border-r-krono-600 '>
               <div className='flex flex-row justify-center items-center gap-2 z-10 cursor-pointer' 
                    onClick={(e) => {
                         window.location.reload();
                    }}
               >
                    <div className=' w-9 h-9 bg-krono-200/65 rounded-xl'></div>
                    <div className='text-[14px] text-center text-krono-0 '>Kröno</div>
               </div>

               <div className=" flex flex-row items-center justify-center gap-0.5 text-center text-[14px] my-2 rounded-2xl p-1 ">
                    <Copyright size={18} strokeWidth={1.5} /><div>{(new Date()).getFullYear()} Kröno. Créer votre présence professionel en ligne.</div>
               </div>

               <div className='flex flex-row items-center justify-center gap-4'>
                    <Modal
                         buttonClassName=''
                         buttonContent= {
                              <div
                                   className="a text-[14px] hover:text-krono-0 "
                                   // href={"#privacy"}
                              >
                                   Confidentialités
                              </div>
                         }
                    >
                         <div className='w-[65vw] h-[75vh] p-3 bg-gray-100 rounded-2xl '>
                         Confidentialités
                         </div>
                    </Modal>
                         
                    <Modal
                         buttonClassName=''
                         buttonContent= {
                              <div
                                   className="a text-[14px] hover:text-krono-0 "
                                   // href={"#guc"}
                              >
                                   CGU
                              </div>
                         }
                    >
                         <div className='w-[65vw] h-[75vh] p-3 bg-gray-100 rounded-2xl '>
                         CGU
                         </div>
                    </Modal>

                    <Modal
                         buttonClassName=''
                         buttonContent= {
                              <div
                                   className="a text-[14px] hover:text-krono-0 "
                                   // href={"#contact"}
                              >
                                   Contact
                              </div>
                         }
                    >
                         <div className='w-[65vw] h-[75vh] p-3 bg-gray-100 rounded-2xl '>
                         Contact
                         </div>
                    </Modal>
                    
               </div>               
          </div>
     )
}

export default Footer
