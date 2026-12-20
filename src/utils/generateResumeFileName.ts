export function generateResumeFileName(
     firstName: string,
     lastName: string
): string {
     const sanitize = (value: string) =>
          value
         .normalize("NFD")
         .replace(/[\u0300-\u036f]/g, "")
         .toLowerCase()
         .trim()
         .replace(/[^a-z0-9]+/g, "-")
         .replace(/^-+|-+$/g, "");
   
     const first = sanitize(firstName);
     const last = sanitize(lastName);
   
     const suffix = Math.random()
     .toString(36)
     .substring(2, 8);
   
     return `cv-${last}-${first}-${suffix}.pdf`;
}