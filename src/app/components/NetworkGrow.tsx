import React from 'react'
import { LucideProps } from 'lucide-react'

const NetworkGrow: React.FC<LucideProps> = ({
     size = 24,
     color = 'currentColor',
     strokeWidth = 2,
     ...props
}) => (
     <svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...props}
     >
          {/* connexions */}
          <line x1="6.41" y1="6.41" x2="10.59" y2="10.59" />
          <line x1="17.59" y1="6.41" x2="13.41" y2="10.59" />
          <line x1="12" y1="14" x2="12" y2="18" />
          <line x1="13.41" y1="13.41" x2="17.59" y2="17.59" />

          {/* nœuds existants */}
          <circle cx="12" cy="12" r="2" />
          <circle cx="5" cy="5" r="2" />
          <circle cx="19" cy="5" r="2" />
          <circle cx="12" cy="20" r="2" />

          {/* nouveau nœud (croissance) */}
          <circle cx="19" cy="19" r="2" />
          <line x1="17.9" y1="19" x2="20.1" y2="19" />
          <line x1="19" y1="17.9" x2="19" y2="20.1" />
     </svg>
)

export default NetworkGrow