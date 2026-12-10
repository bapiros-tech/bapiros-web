import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { Link, useLocation } from "react-router";
import { loginSchema } from "../../../../core/schemas/auth.schema";
import { getErrorMessage } from "../../../../core/services/api.service";
import { authService } from "../../../../core/services/auth.service";
import { useAuthStore } from "../../../../core/stores/auth.store";
import { FormField } from "../../../common/components/FormField";
import { GoogleSignIn } from "../../../common/components/GoogleSignIn";

// After a successful sign-in the PublicGuard redirects (back to `state.from` or the role's home).
export function Login() {
  const signIn = useAuthStore((state) => state.signIn);
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);
    try {
      signIn(await authService.login(data));
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  });

  return (
    <>
      <h1 className="text-3xl leading-tight font-extrabold">Entrar</h1>
      <p className="text-muted mt-2">Acesse sua conta para acompanhar seus pedidos.</p>

      <div className="mt-8">
        <GoogleSignIn onError={setServerError} />

        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <FormField
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="voce@email.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <FormField
            label="Senha"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />

          {serverError && (
            <p role="alert" className="field-error">
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-md btn-primary btn-block mt-2"
          >
            {isSubmitting && (
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            )}
            Entrar
          </button>
        </form>
      </div>

      <p className="text-muted mt-8 text-center">
        Ainda não tem conta?{" "}
        <Link
          to="/register"
          state={location.state}
          className="font-bold text-ink underline decoration-brand-500 decoration-2 underline-offset-4"
        >
          Criar conta
        </Link>
      </p>
    </>
  );
}
