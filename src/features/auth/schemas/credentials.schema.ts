import { z } from 'zod';

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

const email = z.string().trim().pipe(z.email('Saisissez un email valide.'));

export const signInSchema = z.object({
  name: z.string(),
  email,
  password: z.string().min(1, 'Saisissez votre mot de passe.'),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Saisissez votre prénom.'),
  email,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `${PASSWORD_MIN_LENGTH} caractères minimum.`)
    .max(PASSWORD_MAX_LENGTH, `${PASSWORD_MAX_LENGTH} caractères maximum.`),
});

export type CredentialsValues = z.infer<typeof signUpSchema>;
