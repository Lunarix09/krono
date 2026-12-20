export function formatDate(
     created_at: Date | string ,
     updated_at: Date | string ,
     thresholdSeconds: number = 60,
     createdLabel: string = "Créé le : ",
     updatedLabel: string = "Modifié le : ",
     withHour:boolean = false,
     withHourIndicator:boolean = false,
     numericMonth:boolean = false,
): string {
     const locale = typeof navigator !== "undefined"
          ? navigator.language
          : "fr-FR";
     const createdDate = created_at ? new Date(created_at) : null;
     const updatedDate = updated_at ? new Date(updated_at) : null;
   
     const isValid = (d: Date | null): d is Date => 
          d !== null && !Number.isNaN(d.getTime());
   
     if (!isValid(createdDate) && !isValid(updatedDate)) {
          return "Date inconnue";
     }
   
     const dateFormatter = new Intl.DateTimeFormat(locale, {
          day: "numeric",
          month: numericMonth ? "numeric" : "long",
          year: "numeric",
     });

     const dateTimeFormatter = new Intl.DateTimeFormat(locale, {
          day: "numeric",
          month: numericMonth ? "numeric" : "long",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
     });

     const format = (date: Date): string => {
          if (!withHour) {
               return dateFormatter.format(date);
          }

          if (withHourIndicator) {
               return dateTimeFormatter.format(date);
          }

          const parts = dateTimeFormatter.formatToParts(date);
          const hourIndex = parts.findIndex((part) => part.type === "hour");
          if (parts[2]?.type === "month") {
               parts[2].value = parts[2].value.slice(0, 3);
          }

          if (hourIndex === -1) {
               return dateTimeFormatter.format(date);
          }

          const separatorIndex = hourIndex - 1;

          if (parts[separatorIndex]?.type === "literal") {
               parts[separatorIndex].value = ", ";
          }

          return parts.map((part) => part.value).join("");
     };
   
     // si une seule des deux dates est valide, on l'utilise directement
     if (!isValid(createdDate) || !isValid(updatedDate)) {
          const fallback = isValid(updatedDate) ? updatedDate : createdDate!;
          return `${updatedLabel}${format(fallback)}`;
     }
   
     const diffSeconds = Math.abs(
          (updatedDate.getTime() - createdDate.getTime()) / 1000
     );
     const wasModified = diffSeconds > thresholdSeconds;
   
     const date = wasModified ? updatedDate : createdDate;
     const label = wasModified ? updatedLabel : createdLabel;

     return `${label}${format(date)}`;
}