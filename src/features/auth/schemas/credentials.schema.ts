import { z } from 'zod';

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

const email = z.string().trim().pipe(z.email('Saisissez un email valide.'));

const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `${PASSWORD_MIN_LENGTH} caractères minimum.`)
  .max(PASSWORD_MAX_LENGTH, `${PASSWORD_MAX_LENGTH} caractères maximum.`);

export const signInSchema = z.object({
  name: z.string(),
  email,
  password: z.string().min(1, 'Saisissez votre mot de passe.'),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Saisissez votre prénom.'),
  email,
  password: newPassword,
});

export const forgottenPasswordSchema = z.object({ email });

export const newPasswordSchema = z.object({ password: newPassword });

export type CredentialsValues = z.infer<typeof signUpSchema>;
export type ForgottenPasswordValues = z.infer<typeof forgottenPasswordSchema>;
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
