export function Noise() {
     return (
          <div
               className="
                    absolute
                    inset-0
                    pointer-events-none
                    opacity-[0.035]
                    mix-blend-soft-light
                    bg-repeat
                    z-10
               "
               style={{
                    backgroundImage: "url('/noise.svg')",
               }}
          />
     );
}
