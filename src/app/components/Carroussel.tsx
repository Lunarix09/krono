"use client"
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react'

type CarrousselProps = {
     children: React.ReactNode;
     childrenDisplayOnDesKtop?:number;
     childrenDisplayOnTablet?:number;
     childrenDisplayOnMobile?:number;
     containerClassName?: string;
     buttonClassName?: string;
     viewportClassName?: string;
     trackClassName?: string;
     onNext?:()=>void,
     onPrev?:()=>void,
};

const Carroussel = ({ children, containerClassName, buttonClassName, childrenDisplayOnDesKtop, childrenDisplayOnTablet, childrenDisplayOnMobile, viewportClassName, trackClassName, onNext, onPrev }: CarrousselProps) => {
     const trackRef = React.useRef<HTMLDivElement>(null);
     const viewportRef = React.useRef<HTMLDivElement>(null);
     const [itemsPerView, setItemsPerView] = React.useState<number>(3);
     const [currentIndex, setCurrentIndex] = React.useState<number>(0);
     // const [maxItems, setMaxItems] = React.useState<number>(0);
     const [isNext, setIsNext] = React.useState<boolean>(false);
     const maxItems = React.Children.count(children);
     const lastIndex = Math.max(maxItems - itemsPerView, 0);

     
     const getItemsPerView = () => {
          if (window.innerWidth < 425) return childrenDisplayOnMobile || 1;
          if (window.innerWidth < 768 && window.innerWidth > 425) return childrenDisplayOnTablet || 2;
          return childrenDisplayOnDesKtop || 3;
          // if (window.innerWidth < 425) return 1;
          // if (window.innerWidth < 768) return 2;
          // return 3;
     };

     React.useEffect(() => {
          // if (trackRef.current) {
          //      setMaxItems(trackRef.current.children.length);
          // }

          const handleResize = () => {
               const newItemsPerView = getItemsPerView();
               setItemsPerView(newItemsPerView);
               setCurrentIndex(0);
          };

          handleResize();
          window.addEventListener('resize', handleResize);
          return () => window.removeEventListener('resize', handleResize);
     }, []);

     React.useEffect(() => {
          // if (trackRef.current && viewportRef.current) {
          //      // const itemWidth = viewportRef.current.offsetWidth / itemsPerView;
          //      const itemWidth = Math.floor(viewportRef.current.offsetWidth / itemsPerView);
          //      trackRef.current.style.transform = `translateX(${-(currentIndex * itemWidth)}px)`;
          //      console.log("translateX", currentIndex);
          // }

          if (!trackRef.current || !viewportRef.current) return;
          const itemWidth = Math.floor(viewportRef.current.offsetWidth / itemsPerView);
          trackRef.current.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
     
     }, [currentIndex, itemsPerView]);

     React.useEffect(() => {
          if (trackRef.current) {
               const itemWidthValue = `${Math.floor(98 / itemsPerView)}%`;
               Array.from(trackRef.current.children).forEach((child) => {
                    (child as HTMLElement).style.minWidth = itemWidthValue;
               });
          } 
     // Grace à itemWidth on s'assure que chaque item prend la bonne largeur en fonction du nombre d'items visibles
     }, [itemsPerView]);

     const handlePrev = () => {
          // setCurrentIndex( (currentIndex - 1) >= 0 ? currentIndex - 1 : maxItems - itemsPerView);
          
          if (currentIndex <= 0) {
               setCurrentIndex(lastIndex);
          } else {
               setCurrentIndex(Math.max(currentIndex - itemsPerView, 0));
          }
          onPrev?.()
     };

     const handleNext = () => {
          // setCurrentIndex(currentIndex < maxItems - itemsPerView ? currentIndex + 1 : 0);
          if (currentIndex >= lastIndex) {
               setCurrentIndex(0);
          } else {
               setCurrentIndex(Math.min(currentIndex + itemsPerView, lastIndex));
          }
          onNext?.()
     };

     return (
          <div className={`${containerClassName} flex justify-center items-center relative `}>
               {/* Viewport : masque le débordement */}
               <div ref={viewportRef} className={`overflow-hidden flex justify-center items-center ${viewportClassName || ''}`}
                    style={{scrollbarWidth: "none"}}
               >
                    <div
                         ref={trackRef}
                         className={`transition-all duration-500 ease-out ${trackClassName || ''}`}
                    >
                         {children}
                    </div>
               </div>

               {/* Bouton précédent */}
               <button
                    type="button"
                    onClick={(e)=>{
                         e.preventDefault();
                         handlePrev();
                    }}
                    className={`absolute -left-1 active:-left-3 focus:outline-none z-10 transition-all duration-300 ease-in-out ${buttonClassName || ''}`}
               >
                    <ChevronLeft size={26} strokeWidth={3} />
               </button>

               {/* Bouton suivant */}
               <button
                    type="button"
                    onClick={(e)=>{
                         e.preventDefault();
                         handleNext();
                    }}
                    className={`absolute -right-1 active:-right-3 focus:outline-none z-10 transition-all duration-300 ease-in-out ${buttonClassName || ''}`}
               >
                    <ChevronRight size={26} strokeWidth={3} />
               </button>
          </div>
     );
};

export default Carroussel;