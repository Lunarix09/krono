'use client'
import React, { useMemo } from 'react'
import { AreaChart, Area, BarChart, Bar, LineChart, Line, Tooltip, Legend, XAxis, YAxis, } from 'recharts';

type ChartType = 'area' | 'bar' | 'line';

interface ChartsProps {
     data: Record<string, any>[];
     type?: 'area' | 'bar' | 'line';
     stopColor?: string;
     lineStrokeColor?: string;
     lineStrokeWidth?: number | string;
     tooltipStrokeColor?: string;
     className?: string;
     legend?:boolean,
     xAxis?:boolean,
     yAxis?:boolean,
}

/** Résout une couleur Tailwind (ex: "amber-400") en valeur CSS utilisable dans SVG.
 *  Accepte aussi des valeurs CSS directes (#hex, rgb...).
 *  ⚠️  La couleur doit être utilisée quelque part dans l'app pour que Tailwind l'inclue dans le bundle.
 */
function resolveTwColor(twColor: string | undefined, fallback: string): string {
     if (!twColor) return fallback;
     if (/^(#|rgb|hsl|oklch)/.test(twColor)) return twColor;
     if (typeof document === 'undefined') return fallback;

     const el = document.createElement('span');
     el.className = `text-${twColor}`;
     Object.assign(el.style, { position: 'absolute', opacity: '0', pointerEvents: 'none' });
     document.body.appendChild(el);
     const color = getComputedStyle(el).color;
     document.body.removeChild(el);
     return color || fallback;
}

const GRADIENT_ID = 'chart-gradient';

const Charts: React.FC<ChartsProps> = ({
     data,
     type = 'area',
     lineStrokeColor,
     lineStrokeWidth = 2,
     stopColor,
     tooltipStrokeColor,
     className,
     legend=false,
     xAxis=false,
     yAxis=false,
}) => {
     const dataKey = useMemo(
          () => [...new Set(data.flatMap(obj => Object.keys(obj)))][1],
          [data]
     );

     const stroke = resolveTwColor(lineStrokeColor, '#f4a658');
     const fillColor = resolveTwColor(stopColor, '#f4a658');
     const tooltipLine = resolveTwColor(tooltipStrokeColor, '#2c3b4d');
     const withFill = !!stopColor && stopColor !== '';

     const containerClass = className ?? 'w-full h-[55vh]';

     const tooltip = (
          <Tooltip
               cursor={{ 
                    radius: type === 'area' ? 8 : type === 'line' ? 5 : 2.5, 
                    onClick:(e)=>{
                         e.preventDefault();
                    }, 
                    stroke: tooltipLine 
               }}
               content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    return (
                         <div className='relative isolate bg-gray-400/30 rounded-xl text-gray-50 font-medium border-[1.3px]border-krono-gray-200/85 grid grid-rows-2 gap-1 backdrop-blur-[3px] overflow-hidden '>
                              {/* <div className='w[35%] w-full h-full h[50%] inset-0 absolute top-0 right-0 backdrop-blur-[2px] z-0' /> */}
                              <div className='flex flex-row gap-2 p-2 z-10'>
                                   <span className='text-[8px]'>Date</span>
                                   <span className='text-[10px] text-amber-400 font-medium'>
                                        {payload[0].payload.date.split('-').reverse().join('/')}
                                   </span>
                              </div>
                              <div className='flex flex-row gap-2 p-2 z-10'>
                                   <span className='text-[8px]'>Visites</span>
                                   <span className='text-[10px] text-amber-400 font-medium'>
                                        {payload[0].payload.income}
                                   </span>
                              </div>
                         </div>
                    );
               }}
          />
     );

     const defs = withFill && (
          <defs>
               <linearGradient id={GRADIENT_ID} x1={0} y1={0} x2={0} y2={1}>
               <stop offset="25%" stopColor={fillColor} stopOpacity={0.25} />
               <stop offset="90%" stopColor="#ffffff"   stopOpacity={0.2} />
               </linearGradient>
          </defs>
     );

     const sharedProps = {
          className: containerClass,
          Response:true, 
          data,
          onContextMenu: (_: any, e: React.MouseEvent) => e.preventDefault(),
     };

     if (type === 'bar') {
          return (
               <BarChart 
                    className={sharedProps.className}
                    responsive={sharedProps.Response}
                    data={sharedProps.data}
                    onContextMenu={sharedProps.onContextMenu}
               >
                    {defs}
                    {tooltip}
                    {legend && (
                         <Legend />
                    )}
                    {xAxis && (
                         <XAxis dataKey={dataKey} />
                    )}
                    {yAxis && (
                         <YAxis width="auto" dataKey={dataKey}  />
                    )}
                    <Bar
                         dataKey={dataKey}
                         fill={withFill ? `url(#${GRADIENT_ID})` : stroke}
                         stroke={stroke}
                         strokeWidth={lineStrokeWidth}
                         radius={[2.5, 2.5, 2.5, 2.5]}
                    />
               </BarChart>
          );
     }

     if (type === 'line') {
          return (
               <LineChart 
                    className={sharedProps.className}
                    responsive={sharedProps.Response}
                    data={sharedProps.data}
                    onContextMenu={sharedProps.onContextMenu}
               >
                    {defs}
                    {tooltip}
                    {legend && (
                         <Legend />
                    )}
                    {xAxis && (
                         <XAxis dataKey={dataKey} />
                    )}
                    {yAxis && (
                         <YAxis width="auto" dataKey={dataKey}  />
                    )}
                    <Line
                         type="monotone"
                         dataKey={dataKey}
                         stroke={stroke}
                         strokeWidth={lineStrokeWidth}
                         dot={false}
                    />
               </LineChart>
          );
     }

     return (
          <AreaChart 
               className={sharedProps.className}
               responsive={sharedProps.Response}
               data={sharedProps.data}
               onContextMenu={sharedProps.onContextMenu}
          >
               {defs}
               {tooltip}
               {legend && (
                    <Legend />
               )}
               {xAxis && (
                    <XAxis dataKey={dataKey} />
               )}
               {yAxis && (
                    <YAxis width="auto" dataKey={dataKey}  />
               )}
               <Area
                    type="monotone"
                    dataKey={dataKey}
                    stroke={stroke}
                    strokeWidth={lineStrokeWidth}
                    fillOpacity={withFill ? 1 : 0.35}
                    fill={withFill ? `url(#${GRADIENT_ID})` : 'none'}
               />
          </AreaChart>
     );
}

export default Charts
