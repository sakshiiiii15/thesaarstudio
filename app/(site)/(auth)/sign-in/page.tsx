"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { doCredentialsLogin, isGoogleAuthEnabled } from "../../../../app/actions/auth-actions";
import { GoogleSignIn } from "../../../../components/google-sign-in";
import { LoadingSpinner } from "../../../../components/loading-spinner";
import { useToast } from "../../../../hooks/use-toast";
import { signInSchema } from "../../../../lib/schemas/authSchema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../../../components/ui/form";
import { Input } from "../../../../components/ui/input";

export default function SignInPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showGoogle, setShowGoogle] = useState(false);

  useEffect(() => {
    isGoogleAuthEnabled().then(setShowGoogle).catch(() => setShowGoogle(false));
  }, []);

  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof signInSchema>) {
    setLoading(true);
    const ret = await doCredentialsLogin(values.email, values.password);

    if (!ret.success) {
      toast({
        variant: "destructive",
        title: "Unable to sign in",
        description: ret.message,
      });
      setLoading(false);
    } else {
      toast({
        title: "Welcome back",
        description: ret.message,
      });
      router.push(ret.isAdmin ? "/dashboard" : "/account");
      router.refresh();
    }
  }

  return (
    <div className="w-full max-w-md bg-white border border-[#E6E0D6] rounded-xl p-6 sm:p-8 shadow-[0_12px_32px_-16px_rgba(20,20,19,0.12)]">
      <div className="mb-6 text-left">
        <span className="inline-block text-[10px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-1.5">
          Collector Entrance
        </span>
        <h1 className="font-cormorant font-normal text-3xl text-[#141413] mb-1">Sign In</h1>
        <p className="text-xs sm:text-sm text-[#6B6256]">
          Access your saved shipping details and track your artwork orders.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            disabled={loading || form.formState.isSubmitting}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-[#3D3730]">Email Address</FormLabel>
                <FormControl>
                  <Input
                    placeholder="you@example.com"
                    className="bg-[#FAF8F5] border-[#DDD5C7] focus-visible:ring-[#9E6240]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            disabled={loading || form.formState.isSubmitting}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-[#3D3730]">Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    className="bg-[#FAF8F5] border-[#DDD5C7] focus-visible:ring-[#9E6240]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <button
            type="submit"
            disabled={loading || form.formState.isSubmitting}
            className="w-full py-3 px-6 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <LoadingSpinner /> : "Sign In"}
          </button>

          {showGoogle && (
            <div className="pt-2">
              <div className="relative my-3 text-center text-[11px] uppercase tracking-wider text-[#8C8275]">
                <span className="bg-white px-2 relative z-10">or</span>
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#EAE3D8]" />
              </div>
              <GoogleSignIn loading={loading} setLoading={setLoading} />
            </div>
          )}
        </form>
      </Form>

      <div className="mt-6 pt-5 border-t border-[#EAE3D8] text-center text-xs text-[#6B6256]">
        New to The Saar Studio?{" "}
        <Link href="/sign-up" className="font-semibold text-[#9E6240] hover:underline">
          Create Collector Account
        </Link>
      </div>
    </div>
  );
}
