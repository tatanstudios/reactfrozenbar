import { Link } from "react-router-dom";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { useSignIn } from "../../hooks/login/useSignIn.ts";
import LoadingOverlay from "../ui/loading/LoadingOverlay.tsx";

function SignInForm() {
  const {
    email,
    emailError,
    password,
    passwordError,
    loading,
    showPassword,
    aviso,
    setEmail,
    setPassword,
    setShowPassword,
    validateEmail,
    handleSubmit,
  } = useSignIn();

  return (
      <div className="min-h-screen flex flex-col items-center justify-start bg-[#262022] px-4 pb-10 pt-10">

        <img src="/images/logo/logoe.jpg" alt="Logo" className="h-40 sm:h-56 mb-6 max-w-full object-contain"/>

        <div className="w-full max-w-md p-6 sm:p-8 bg-white rounded-xl shadow-2xl">
          <div className="mb-6 text-center">
            <h1 className="mb-2 text-2xl font-semibold text-gray-800">
              Iniciar sesión
            </h1>
            <p className="text-sm text-gray-500">
              Ingresa tu correo y contraseña
            </p>
          </div>

          {aviso && (
            <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {aviso}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <Label>Correo electrónico *</Label>
              <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    validateEmail(e.target.value);
                  }}
                  className={emailError ? "border-red-500" : ""}
                  maxLength={100}
              />
              {emailError && <p className="text-sm text-red-500">{emailError}</p>}
            </div>

            <div>
              <Label>Contraseña *</Label>
              <div className="relative">
                <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-12"
                />
                {/* Botón (no span): se puede tocar cómodo en el teléfono y lo anuncia el lector de pantalla */}
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeIcon className="size-5"/> : <EyeCloseIcon className="size-5"/>}
                </button>
              </div>
              {passwordError && (
                  <p className="text-sm text-red-500">{passwordError}</p>
              )}
            </div>

            <div className="text-right">
              <Link to="/reset-password" className="text-sm text-blue-600">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {loading && <LoadingOverlay />}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Iniciando sesión..." : "Iniciar sesión"}
            </Button>

          </form>
        </div>
      </div>
  );
}

export default SignInForm
