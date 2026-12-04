"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { doSignUp, isGoogleAuthEnabled } from "../../../../app/actions/auth-actions";
import { GoogleSignIn } from "../../../../components/google-sign-in";
import { LoadingSpinner } from "../../../../components/loading-spinner";
import { useToast } from "../../../../hooks/use-toast";
import { signUpSchema, SignUpSchema } from "../../../../lib/schemas/authSchema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../../../components/ui/form";
import { Input } from "../../../../components/ui/input";

export default function SignUpPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showGoogle, setShowGoogle] = useState(false);

  useEffect(() => {
    isGoogleAuthEnabled().then(setShowGoogle).catch(() => setShowGoogle(false));
  }, []);

  const form = useForm<SignUpSchema>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
      password: "",
    },
  });

  async function onSubmit(values: SignUpSchema) {
    setLoading(true);
    const ret = await doSignUp(values);

    if (!ret.success) {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: ret.message,
      });
      setLoading(false);
    } else {
      toast({
        title: "Welcome to The Saar Studio",
        description: ret.message,
      });
      router.push("/account");
      router.refresh();
    }
  }

  return (
    <div className="w-full max-w-lg bg-white border border-[#E6E0D6] rounded-xl p-6 sm:p-8 shadow-[0_12px_32px_-16px_rgba(20,20,19,0.12)] my-6">
      <div className="mb-5 text-left">
        <span className="inline-block text-[10px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-1.5">
          Collector Registration
        </span>
        <h1 className="font-cormorant font-normal text-3xl text-[#141413] mb-1">
          Create Your Account
        </h1>
        <p className="text-xs sm:text-sm text-[#6B6256]">
          Save your contact &amp; delivery address once for effortless email orders and tracking.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField
              control={form.control}
              name="name"
              disabled={loading}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-[#3D3730]">Full Name *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ananya Sharma"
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
              name="phone"
              disabled={loading}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-[#3D3730]">Phone / WhatsApp *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="+91 98765 43210"
                      className="bg-[#FAF8F5] border-[#DDD5C7] focus-visible:ring-[#9E6240]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="email"
            disabled={loading}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-[#3D3730]">Email Address *</FormLabel>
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
            name="addressLine"
            disabled={loading}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-[#3D3730]">Delivery Address *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="House / Flat No., Street, Landmark"
                    className="bg-[#FAF8F5] border-[#DDD5C7] focus-visible:ring-[#9E6240]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField
              control={form.control}
              name="city"
              disabled={loading}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-[#3D3730]">City *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Mumbai"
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
              name="state"
              disabled={loading}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-[#3D3730]">State *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Maharashtra"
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
              name="pincode"
              disabled={loading}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-[#3D3730]">PIN Code *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="400001"
                      className="bg-[#FAF8F5] border-[#DDD5C7] focus-visible:ring-[#9E6240]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="password"
            disabled={loading}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-[#3D3730]">Password *</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="At least 8 characters"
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
            disabled={loading}
            className="w-full py-3 px-6 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
          >
            {loading ? <LoadingSpinner /> : "Create Collector Account"}
          </button>

          {showGoogle && (
            <div className="pt-1">
              <div className="relative my-3 text-center text-[11px] uppercase tracking-wider text-[#8C8275]">
                <span className="bg-white px-2 relative z-10">or</span>
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#EAE3D8]" />
              </div>
              <GoogleSignIn loading={loading} setLoading={setLoading} />
            </div>
          )}
        </form>
      </Form>

      <div className="mt-5 pt-4 border-t border-[#EAE3D8] text-center text-xs text-[#6B6256]">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-[#9E6240] hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}
