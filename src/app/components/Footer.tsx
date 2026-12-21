"use client";

import { Copyright } from 'lucide-react';
import React from 'react';
import Link from 'next/link';
import LegalModal, { LEGAL_CLOSE_CLASSNAME } from './LegalModal';
import ContactModal from './ContactModal';
import { PRIVACY_DOCUMENT, TERMS_DOCUMENT } from '@/content/legal';

const FOOTER_LINK_CLASSNAME = "a text-[14px] hover:text-krono-white cursor-pointer";

const Footer = () => {
     return (
          <div className=' w-full pt-3 pb-4 px-5 flex flex-row max-md:flex-col items-center justify-between text-krono-gray-500 border-t-[1.3px] border-r-krono-gray-500 '>
               <div className='flex flex-row justify-center items-center gap-2 z-10 cursor-pointer'
                    onClick={(e) => {
                         window.location.reload();
                    }}
               >
                    <div className=' w-9 h-9 bg-krono-emerald-500/65 rounded-xl'></div>
                    <div className='text-[14px] text-center text-krono-white '>Kröno</div>
               </div>

               <div className=" flex flex-row items-center justify-center gap-0.5 text-center text-[14px] my-2 rounded-2xl p-1 ">
                    <Copyright size={18} strokeWidth={1.5} /><div>{(new Date()).getFullYear()} Kröno. Créer votre présence professionel en ligne.</div>
               </div>

               <div className='flex flex-row items-center justify-center gap-4'>
                    <Link href={"/about"} className={FOOTER_LINK_CLASSNAME}>
                         À propos
                    </Link>

                    <LegalModal
                         document={PRIVACY_DOCUMENT}
                         closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                         buttonClassName=''
                         buttonContent={
                              <div className={FOOTER_LINK_CLASSNAME}>
                                   Confidentialités
                              </div>
                         }
                    />

                    <LegalModal
                         document={TERMS_DOCUMENT}
                         closeBtnClassName={LEGAL_CLOSE_CLASSNAME}
                         buttonClassName=''
                         buttonContent={
                              <div className={FOOTER_LINK_CLASSNAME}>
                                   CGU
                              </div>
                         }
                    />

                    <ContactModal
                         buttonClassName=''
                         buttonContent={
                              <div className={FOOTER_LINK_CLASSNAME}>
                                   Contact
                              </div>
                         }
                    />
               </div>
          </div>
     )
}

export default Footer
