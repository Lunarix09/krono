// Règles de mot de passe partagées entre le client et le serveur.
// Un seul endroit pour le minimum, les critères et le calcul de robustesse.

export const PASSWORD_MIN_LENGTH = 8;
export const RESET_CODE_LENGTH = 6;

export interface PasswordRule {
     id: string;
     /** Libellé complet affiché dans la liste des critères */
     label: string;
     /** Libellé court affiché dans la carte « recette » */
     short: string;
     ok: boolean;
}

export interface PasswordStrengthResult {
     rules: PasswordRule[];
     passed: number;
     /** 0 = trop court, 1 = faible, 2 = moyen, 3 = bon, 4 = excellent */
     level: 0 | 1 | 2 | 3 | 4;
     label: string;
     percent: number;
     valid: boolean;
     firstMissing: string | null;
}

/**
 * Évalue un mot de passe.
 * `valid` est vrai seulement si les 4 critères sont remplis.
 */
export function evaluatePassword(password: string): PasswordStrengthResult {
     const rules: PasswordRule[] = [
          {
               id: "length",
               label: `Au moins ${PASSWORD_MIN_LENGTH} caractères`,
               short: `${PASSWORD_MIN_LENGTH} caractères min.`,
               ok: password.length >= PASSWORD_MIN_LENGTH,
          },
          {
               id: "case",
               label: "Une majuscule et une minuscule",
               short: "Majuscule + minuscule",
               ok: /[a-z]/.test(password) && /[A-Z]/.test(password),
          },
          {
               id: "digit",
               label: "Au moins un chiffre",
               short: "Un chiffre",
               ok: /\d/.test(password),
          },
          {
               id: "symbol",
               label: "Au moins un symbole (! @ # …)",
               short: "Un symbole",
               ok: /[^A-Za-z0-9]/.test(password),
          },
     ];

     const passed = rules.filter((rule) => rule.ok).length;
     const firstMissing = rules.find((rule) => !rule.ok)?.label ?? null;
     const labels = ["Trop court", "Faible", "Moyen", "Bon", "Excellent"] as const;
     const level = (password.length === 0 ? 0 : passed) as 0 | 1 | 2 | 3 | 4;
     const percent = password.length === 0
          ? 0
          : Math.min(100, Math.round((passed / rules.length) * 100));

     return {
          rules,
          passed,
          level,
          label: labels[level],
          percent,
          valid: passed === rules.length,
          firstMissing,
     };
}
