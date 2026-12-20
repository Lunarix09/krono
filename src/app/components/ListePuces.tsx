import React from 'react'

interface ListePucesProps {
  items: string[] | React.ReactNode[]; // Liste d'items à afficher
  puce?: any; // Type de puce, peut être une icône ou un composant
  containerClassName?: string; // Classe CSS pour le conteneur
  rowClassName?: string; // Classe CSS pour chaque ligne
  itemClassName?: string; // Classe CSS pour chaque item

}

const ListePuces = ({ items, puce, containerClassName, rowClassName, itemClassName }: ListePucesProps) => {
     return (
          <div className={`${containerClassName ?? ' w-full flex flex-col gap-2 justify-start items-start'}`}>
               {items.map((item, index) => (
                    <div key={`${index}_item`}
                         className={`${rowClassName ?? ' w-full flex flex-row gap-2 justify-start items-start'}`}
                    >
                         {puce ?? '•'}
                         <div className={`${itemClassName ?? ' text-[14px]'}`} >{item}</div>
                    </div>
               ))}
          </div>
     )
}

export default ListePuces
