"use client"
import React from 'react'
import Link from 'next/link';
import Modal from './Modal';
import { ArrowRight, Menu } from 'lucide-react';
import SignInUp from './SignInOrUp';
import { useRouter } from 'next/navigation';
import MenuIcon from './MenuIcon';

const NavBar = () => {
  
  const router = useRouter();

  const navBarRef = React.useRef<HTMLDivElement>(null);
  const linkRef1 = React.useRef<HTMLAnchorElement>(null);
  const linkRef2 = React.useRef<HTMLAnchorElement>(null);
  const linkRef3 = React.useRef<HTMLAnchorElement>(null);
  const [menuOpen, setMenuOpen] = React.useState<boolean>(false);

  function useSlideInOnView(ref: React.RefObject<HTMLDivElement | HTMLAnchorElement | null>,  thr: number = 0.25, delay: number= 100, animationClass: string = "slide-top") {
    const element = ref.current;
    if (!element) return;
  
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !element.classList.contains("animated")) {
        setTimeout(() => {
          element.classList.add(animationClass);
        }, thr);
        element.classList.add("animated");
        observer.disconnect();
      }
      setTimeout(() => {
        element.classList.remove("animated");
      }, 2000);
    },
    {
      threshold: 0.2,
    },
    );
    observer.observe(element);
  
     return () => observer.disconnect();
  };

  React.useEffect(()=>{
    // setTimeout(() => {
    //   navBarRef.current?.classList.add("slide-bottom");
    // }, 210);

    // let thr = 0.0;
    // for (const ref of [linkRef1, linkRef2, linkRef3]) {
    //   useSlideInOnView(ref, 0.25, thr);
    //   thr += 250;
    // };

    document.addEventListener("click", (e) => {
      const isContent = (e.target as HTMLElement).closest(".navbar");
      const ismodal = (e.target as HTMLElement).closest(".modal");
      if (!isContent && !ismodal) {setMenuOpen(false)};
    });
   
  },[]);

  return ( 
    <div className=' fixed top-1.5 left-[1%] w-[98%] h-[10vh] isolate z-20 ' >
      <div ref={navBarRef} className=' nav-slide-bottom flex flex-row justify-between items-center p-2 rounded-b-2xl text-krono-gray-200 font-bricolage_grotesque bg-krono-white/10 backdrop-blur-[8px] transition-all duration-300 ease-in-out isolate z-10 '
        // style={{
        //   animation: "navSlideBottom 1s ease forwards"
        // }}
      >
        <div className='flex flex-row justify-center items-center gap-2 z-10 cursor-pointer' 
          onClick={(e) => {
            router.push("/");
            router.refresh();
            window.location.reload();
          }}
        >
          <div className=' w-9 h-9 bg-krono-emerald-500/65 rounded-xl'></div>
          <div className='text-[18px] text-center text-krono-white '>Kröno</div>
        </div>

        <div className=' max-[680px]:hidden flex-1 flex flex-row justify-center max-md:justify-end items-center gap-3 text-[16.5px] z-10'>
          <Link
            ref={linkRef1}
            className="a hover:text-krono-white "
            href={"/#features"}
          >
            Fonctionalités
          </Link>
          <Link
            ref={linkRef2}
            className="a hover:text-krono-white"
            href={"/#templates"}
          >
            Modeles
          </Link>
          <Link
            ref={linkRef3}
            className="a hover:text-krono-white "
            href={"/#pricing"}
          >
            Tarifs
          </Link>

          <div className=' w-fit flex max-[680px]:flex-col justify-start items-center gap-4 '>
            <Modal
              buttonClassName=''
              buttonContent= {
                <button 
                  className=' max-[680px]:w-full button hover:text-krono-white border[1.3px] bg-krono-emerald-500/40 backdrop-blur-[1px] py-1 px-2 rounded-lg cursor-pointer '
                >Connexion</button>
              }
            >
              <SignInUp isSignInExternal={true} />
            </Modal>

            <Modal
              buttonClassName=''
              buttonContent= {
                <button 
                  className=' relative isolate group/signup max-[680px]:w-full flex justify-start items-center py-1 px-2 button uppercase font-medium hover:text-krono-white bg-linear-to-br from20% from-krono-navy-800/50 to-50% to-slate-400 overflow-hidden rounded-lg cursor-pointer '
                >
                  <span className=' z-10'>Commencer</span> <ArrowRight size={20} strokeWidth={2} className=' group-hover/signup:translate-x-2 transition-all duration-250 ease-cubic-bezier z-10' />
                  <div className=' absolute -top-6 -left-30 w-45 h-15 rounded-full bg-krono-navy-800/50 blur-[5px] group-hover/signup:translate-x-14 group-active/signup:translate-x-14 transition-all duration-300 ease-cubic-bezier z-0' />
                </button>
              }
            >
              <SignInUp isSignInExternal={false} />
            </Modal>
          </div>
        </div>

        <button
          className={` navbar btnmenu min-[680px]:hidden button p-1.5 font-medium button rounded-lg transition-all duration-300 ease-in-out cursor-pointer z-10 ${menuOpen ? 'text-white bg-amber-400/40 backdrop-blur-[1px] bgred-500/40' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <MenuIcon isOpen={menuOpen} setIsOpen={setMenuOpen} size={28} strokeWidth={2.25} />
        </button>

      </div>

      {menuOpen && (
        <div className=' modal slide-bottom min-[680px]:hidden absolute top-full right-1/2 translate-x-1/2 w-full flex flex-col justify-between items-start gap-3 p-2 pl-6 text-[18px] text-krono-gray-200 font-medium backdrop-blur-[15px] rounded-b-2xl bg-krono-gray-200/50 transition-all duration-300 ease-in-out -z-10'>
          <Link
            ref={linkRef1}
            className="a hover:text-krono-white relative flex justify-start items-center "
            href={"/#features"}
            onClick={()=>{
              // setMenuOpen(false)
              setTimeout(()=>{setMenuOpen(false)}, 300)
            }}
          >
            Fonctionalités
            <span className=' absolute top-1/2 -left-4 -translate-y-1/2 bg-krono-navy-800 w-2.5 h-2.5 rounded-[3px] ' />
          </Link>
          <Link
            ref={linkRef2}
            className="a hover:text-krono-white relative flex justify-start items-center "
            href={"/#templates"}
            onClick={()=>{
              // setMenuOpen(false)
              setTimeout(()=>{setMenuOpen(false)}, 300)
            }}
          >
            Modeles
            <span className=' absolute top-1/2 -left-4 -translate-y-1/2 bg-krono-navy-800 w-2.5 h-2.5 rounded-[3px] ' />
          </Link>
          <Link
            ref={linkRef3}
            className="a hover:text-krono-white relative flex justify-start items-center "
            href={"/#pricing"}
            onClick={()=>{
              setTimeout(()=>{setMenuOpen(false)}, 300)              
            }}
          >
            Tarifs
            <span className=' absolute top-1/2 -left-4 -translate-y-1/2 bg-krono-navy-800 w-2.5 h-2.5 rounded-[3px] ' />
          </Link>

          <div className=' w-full flex flex-col justify-start items-start gap-4 '>
            <Modal
              buttonClassName=' w-full '
              buttonContent= {
                <button 
                  className=' w-full button hover:text-krono-white uppercase border[1.3px] bg-krono-emerald-600/60 backdrop-blur-[1px] p-2 rounded-lg cursor-pointer '
                >Connexion</button>
              }
            >
              <SignInUp isSignInExternal={true} />
            </Modal>

            <Modal
              buttonClassName=' w-full '
              buttonContent= {
                <button 
                  className=' relative isolate group/signup w-full flex justify-center items-center p-2 button uppercase font-medium text-krono-white/80 hover:text-krono-white bg-slate-400 overflow-hidden rounded-lg cursor-pointer '
                >
                  <span className=' z-10'>Commencer</span> <ArrowRight size={20} strokeWidth={2} className=' group-hover/signup:translate-x-2 group-active/signup:translate-x-2 transition-all duration-250 ease-cubic-bezier z-10' />
                  {/* <div className=' absolute -top-6 -left-16 w-45 h-15 rounded-full bg-krono-navy-800/45 blur-[6px] group-hover/signup:translate-x-23 transition-all duration-300 ease-cubic-bezier z-0' /> */}
                </button>
              }
            >
              <SignInUp isSignInExternal={false} />
            </Modal>
          </div>
        </div>
      )}
    </div>
  )
}

export default NavBar

