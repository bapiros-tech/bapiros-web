import { z } from "zod";

// Same rules as bapiros-api (src/auth/auth.schemas.ts): the API validates again.
const email = z.email("E-mail inválido").trim().toLowerCase();

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Informe sua senha"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Informe seu nome").max(120),
    email,
    password: z
      .string()
      .min(8, "A senha precisa ter ao menos 8 caracteres")
      .max(128),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não conferem",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type RegisterInput = Omit<RegisterForm, "confirmPassword">;
