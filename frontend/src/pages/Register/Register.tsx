import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import AuthShell from "../../components/forms/AuthShell";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { errorMessage } from "../../services/api";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters").regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number"),
});
type Values = z.infer<typeof registerSchema>;

export default function Register() {
  const { register: signUp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (v: Values) => {
    setServerError("");
    try {
      await signUp(v.name, v.email, v.password);
      toast("Account created. Welcome to Curtain Call.");
      navigate("/", { replace: true });
    } catch (e) {
      setServerError(errorMessage(e));
    }
  };

  return (
    <AuthShell title="Take your seat" subtitle="Create an account to book and manage tickets." footer={<>Already a member? <Link className="text-gold hover:underline" to="/login">Log in</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div role="alert" className="min-h-[3rem]">{serverError && <p className="mb-2 rounded-xl border border-rose/40 bg-rose/10 px-4 py-3 text-sm text-rose">{serverError}</p>}</div>
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" autoComplete="name" className="input" {...register("name")} />
        <p className="field-error" role="alert">{errors.name?.message}</p>
        <label className="label mt-2" htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" className="input" {...register("email")} />
        <p className="field-error" role="alert">{errors.email?.message}</p>
        <label className="label mt-2" htmlFor="password">Password</label>
        <div className="relative">
          <input id="password" type={show ? "text" : "password"} autoComplete="new-password" className="input !pr-12" {...register("password")} />
          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-paper/50 hover:text-gold" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>
        <p className="field-error" role="alert">{errors.password?.message}</p>
        <button type="submit" className="btn btn-gold mt-4 w-full" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="animate-spin" size={16} />Creating…</> : "Create account"}</button>
      </form>
    </AuthShell>
  );
}
