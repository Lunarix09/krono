import React from 'react'
import { Checkbox } from './Checkbox';

interface TableProps {
     captionChild?: React.ReactNode,
     headRowChildren: React.ReactNode[],
     /** Classes du conteneur scrollable qui enveloppe toute la table (thead + tbody) */
     wrapperClassName?: string,
     tHeadClassName?:string,
     tBodyClassName?:string,
     /** Une ligne = un tableau de cellules, dans le même ordre que headRowChildren */
     children: React.ReactNode[][],
     captionChildClassName?: string,
     className?: string,
     headRowClassName?: string,
     headChildrenClassName?: string,
     childrenClassName?: string,
     childrenRowClassName?: string,
     withSelectionColumn?: boolean,
     selectionColumnHeadContent?: string | React.ReactNode,
     indiceColumnHeadContent?: string | React.ReactNode,
     /** Indices (basés sur l'ordre original, avant reverse) des lignes actuellement sélectionnées */
     headIndiceColumnClassName?:string,
     indiceColumnClassName?:string,
     selectionColumnClassName?:string,
     onSelectionChange?: (selectedIndices: number[]) => void,
     withIndiceColumn?: boolean,
     decreasingIndice?: boolean,
     reverse?: boolean,
}

const Table: React.FC<TableProps> = ({
     captionChild,
     headRowChildren,
     wrapperClassName,
     tHeadClassName,
     tBodyClassName,
     children,
     className,
     headRowClassName,
     headChildrenClassName,
     childrenClassName,
     childrenRowClassName,
     captionChildClassName,
     withSelectionColumn = false,
     selectionColumnHeadContent,
     indiceColumnHeadContent,
     headIndiceColumnClassName,
     indiceColumnClassName,
     selectionColumnClassName,
     onSelectionChange,
     withIndiceColumn = false,
     decreasingIndice = false,
     reverse = false,
}) => {
     // dérive l'ordre d'affichage sans jamais muter le tableau `children` reçu en props,
     // et se recalcule bien à chaque changement de children ou de reverse
     const rows = React.useMemo(() => {
          const withOriginalIndex = children.map((cells, originalIndex) => ({
               originalIndex,
               cells,
          }));

          return reverse ? withOriginalIndex.reverse() : withOriginalIndex;

     }, [children, reverse]);

     const [selected, setSelected] = React.useState<Set<number>>(new Set());

     const toggleSelection = (originalIndex: number) => {
          const next = new Set(selected);
          if (next.has(originalIndex)) {
               next.delete(originalIndex);
          } else {
               next.add(originalIndex);
          }
          setSelected(next);
          onSelectionChange?.(Array.from(next));
     };

     // nombre total de colonnes, pour que les deux tables (header/corps)
  // se partagent exactement le même nombre de <col> et donc la même largeur par colonne
  const columnCount =
    headRowChildren.length + (withSelectionColumn ? 1 : 0) + (withIndiceColumn ? 1 : 0);
 
     const colgroup = (
          <colgroup>
               {Array.from({ length: columnCount }).map((_, i) => (
                    <col key={i} />
               ))}
          </colgroup>
     );
     
     // table-layout: fixed est indispensable ici : sans ça, les deux tables (header et corps)
     // calculeraient des largeurs de colonnes indépendamment selon leur propre contenu,
     // et les colonnes ne s'aligneraient plus entre le header statique et le corps scrollable.
     const tableBaseClass = "w-full table-fixed border-separate border-spacing-0";
     
     React.useEffect(() => {
          setSelected(new Set());
          
     }, [children, reverse]);

     return (
          <div className={className ?? ""}>
               {captionChild && (
                    <div className={captionChildClassName ?? ""}>{captionChild}</div>
               )}
          
               {/* table du header : jamais dans la zone scrollable, donc toujours visible */}
               <table className={tableBaseClass}>
                    {colgroup}

                    <thead className={` ${tHeadClassName ?? "w-full "} `} >
                         <tr className={` ${headRowClassName ?? ""} `}>
                              {withSelectionColumn && (
                                   <th className={` ${selectionColumnClassName ?? ""}`}>
                                        {selectionColumnHeadContent ? selectionColumnHeadContent : "#"}
                                   </th>
                              )}

                              {withIndiceColumn && (
                                   <th className={` ${headIndiceColumnClassName ?? ""} `}>
                                        {indiceColumnHeadContent ? indiceColumnHeadContent : "#"}
                                   </th>
                              )}

                              {headRowChildren.map((c, i) => (
                                   <th key={`headChildren_${i}`} className={` ${headChildrenClassName ?? ""}`}>
                                        {c}
                                   </th>
                              ))}
                         </tr>
                    </thead>
               </table>

               {/* zone scrollable : uniquement le corps, dans sa propre table avec les mêmes <col> */}
               <div className={wrapperClassName ?? ""}>
                    <table className={tableBaseClass}>
                         {colgroup}
                         
                         <tbody className={` ${tBodyClassName ?? ""}`}>
                              {rows.map( ( { originalIndex, cells }, displayIndex) => (
                                   <tr key={`tbody_row_${originalIndex}`} className={childrenClassName ?? ""}>
                                        {withSelectionColumn && (
                                             <td className={` ${selectionColumnClassName ?? ""}`} >
                                                  <Checkbox 
                                                       check={selected.has(originalIndex)} 
                                                       onCheck={() => toggleSelection(originalIndex)} 
                                                       duration={300} 
                                                       className="" 
                                                  />
                                             </td>
                                        )}

                                        {withIndiceColumn && (
                                             <td className={` ${indiceColumnClassName ?? ""}`} >
                                                  {reverse || decreasingIndice ? rows.length - displayIndex : displayIndex + 1}
                                             </td>
                                        )}

                                        {cells.map((cell, cellIndex) => (
                                             <td key={cellIndex} className={childrenRowClassName ?? ""}>
                                                  {cell}
                                             </td>
                                        ))}
                                   </tr>
                              ))}
                         </tbody>
                    </table>
               </div>
          </div>
     )
}

export default Table
