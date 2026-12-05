import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { useNavigate } from "react-router";
import { LogIn } from "lucide-react";

import { useLogin } from "../features/auth/hooks/uselogin";

import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { PasswordField } from "../components/ui/PasswordField";

import authBackground from "../assets/images/Mother and Child with Teal Space.png";
import logo from "../assets/images/logo.svg";

function getLoginErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "تعذر الاتصال بالسيرفر."
    );
  }

  return error instanceof Error
    ? error.message
    : "حدث خطأ أثناء تسجيل الدخول.";
}

export function LoginPage() {
  const navigate = useNavigate();

  const login = useLogin();

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const identifier = String(
      formData.get("identifier") ?? "",
    ).trim();

    const password = String(
      formData.get("password") ?? "",
    );

    login.mutate(
      {
        identifier,
        password,
      },
      {
        onSuccess: () => navigate("/subscriptions", { replace: true }),
      },
    );
  }

  return (
    <main
      dir="rtl"
      className="relative isolate min-h-dvh bg-heading"
    >
      <img
        src={authBackground}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-heading/15"
      />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-7xl flex-col px-4 py-6 sm:px-8">
        <header>
          <div className="flex items-center gap-3 text-surface">
            <img
              src={logo}
              alt=""
              className="size-14 shrink-0 scale-[1.6] object-contain"
            />

            <span className="text-2xl font-bold">
              ما كبرت
            </span>
          </div>
        </header>

        <div className="grid flex-1 items-center py-8 lg:grid-cols-2">
          <Card className="mx-auto w-full max-w-md p-6 shadow-xl sm:p-8">
            <div className="mb-7 border-b border-outline pb-6 text-center">
              <h1 className="text-page-title text-heading">
                تسجيل الدخول إلى حسابك
              </h1>

              <p className="mt-3 text-body leading-7 text-muted">
                أدخل بريدك الإلكتروني أو رقم هاتفك وكلمة
                المرور للمتابعة.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              aria-busy={login.isPending}
              onChange={() => {
                if (login.isError) {
                  login.reset();
                }
              }}
            >
              <fieldset
                disabled={login.isPending}
                className="space-y-5"
              >
                <TextField
                  label="البريد الإلكتروني أو رقم الهاتف"
                  name="identifier"
                  type="text"
                  dir="ltr"
                  placeholder="name@example.com"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  pattern=".*\S.*"
                />

                <PasswordField
                  label="كلمة المرور"
                  name="password"
                  placeholder="أدخل كلمة المرور"
                  autoComplete="current-password"
                  required
                />

                {login.isError && (
                  <p
                    role="alert"
                    className="rounded-control bg-error-bg px-3 py-2 text-body text-error-foreground"
                  >
                    {getLoginErrorMessage(login.error)}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={login.isPending}
                  className="w-full"
                >
                  <LogIn
                    aria-hidden="true"
                    size={18}
                  />

                  {login.isPending
                    ? "جارٍ تسجيل الدخول…"
                    : "تسجيل الدخول"}
                </Button>
              </fieldset>
            </form>
          </Card>
        </div>
      </div>
    </main>
  );
}
