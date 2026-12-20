import React from 'react'

interface CircleProps { 
     children?: React.ReactNode; 
     scale: number, 
     order: number, 
     circleWidth?:string, 
     orderClassName?:string, 
     circle1ClassName?:string, 
     circle2ClassName?:string 
}

const Circle = ({ children, scale, order, circleWidth, orderClassName, circle1ClassName, circle2ClassName }: CircleProps) => {
     const radius = 36;
     const circumference = 2 * Math.PI * radius;

     // Au départ offset = circumference entier → cercle vide
     const [currentOffset, setCurrentOffset] = React.useState(circumference);
     const circleRef = React.useRef<SVGCircleElement>(null);

     React.useEffect(() => {
     const observer = new IntersectionObserver(
          ([entry]) => {
          if (entry.isIntersecting) {
               // L'élément est visible → on déclenche l'animation
               setCurrentOffset(circumference * (1 - (order *100/scale) / 100));
               observer.disconnect(); // une seule fois suffit
          }
          },
          { threshold: 0.5 } // se déclenche quand 50% de l'élément est visible
     );

     if (circleRef.current) observer.observe(circleRef.current);
     return () => observer.disconnect();
     }, [order, circumference]);

     return (
          <div className="flex flex-col items-center justify-center gap-2">
               {/* Conteneur relatif pour positionner le contenu au-dessus du SVG */}
               <div className="relative flex flex-col items-center justify-center">
                    <svg className={`${circleWidth ? circleWidth : ""} `} viewBox="0 0 90 90">

                         <circle cx={45} cy={45} r={radius} fill="none" className={` ${circle1ClassName !=="" ? circle1ClassName : "stroke-gray-100 stroke-[6px]"}  `} />

                         <circle
                              ref={circleRef}
                              r={radius}
                              cx={45} cy={45}
                              fill="none"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              strokeDashoffset={currentOffset}   // ← passe de circumference → offset réel
                              transform="rotate(-90 45 45)"
                              style={{
                                   transition: "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)",
                              }}
                              className={`${circle2ClassName ? circle2ClassName : " stroke-[#f4a658] stroke-[6px] "}  `}
                         />
                    </svg>

                    {/* <text x="45" y="45" textAnchor="middle" dominantBaseline="central"
                         className={`${orderClassName ? orderClassName : " text-xs font-medium text-oc_neutral-800"}  `}
                    >
                         {order}/5
                    </text> */}
                    <div className={`${orderClassName ? orderClassName : " absolute inset-0 flex items-center justify-center text-xs font-medium "}  `}>
                         {order}/{scale}
                    </div>

                    {/* Les children sont ici, en absolu au-dessus du SVG */}
                    <div className="absolute flex flex-col items-center justify-center gap-1">
                         {children}
                    </div>
               </div>          
          </div>
     );
}

export default Circle
