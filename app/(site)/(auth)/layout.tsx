import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserFromId } from "../../../app/actions/user-actions";
import { auth } from "../../../lib/auth";

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  try {
    const session = await auth();

    if (session?.user?.id && process.env.DATABASE_URL?.trim()) {
      const user = await getUserFromId(session.user.id);
      if (user) {
        redirect(user.isAdmin ? "/dashboard" : "/account");
      }
    }
  } catch (err) {
    // Allow auth pages to load cleanly even if DB isn't configured yet, while letting Next.js redirect propagate
    if (err instanceof Error && err.message === "NEXT_REDIRECT") {
      throw err;
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] flex flex-col lg:flex-row">
      {/* Left Studio Editorial Panel */}
      <div className="hidden lg:flex lg:w-[44%] relative bg-[#EFE9DF] border-r border-[#E6E0D6] flex-col justify-between p-10 overflow-hidden">
        <div className="relative z-10">
          <Link href="/" className="font-cormorant font-semibold text-2xl text-[#141413]">
            The Saar Studio
          </Link>
        </div>

        <div className="relative z-10 my-auto max-w-md">
          <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-[#DDD5C7] shadow-md mb-6">
            <Image
              src="/resources/gallery/studio-easel.jpg"
              alt="The Saar Studio painting atelier"
              fill
              className="object-cover"
              sizes="40vw"
            />
          </div>
          <p className="font-cormorant italic text-2xl text-[#141413] leading-snug mb-2">
            “Where soul meets canvas — thoughtfully crafted originals and archival prints.”
          </p>
          <p className="text-xs text-[#6B6256]">
            Sakshi Tiwari • @my_artisticheart
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#786F64]">
          <Link href="/" className="hover:text-[#9E6240] transition-colors">
            ← Return to Studio Gallery
          </Link>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 relative">
        <div className="w-full max-w-md flex items-center justify-between mb-6 lg:hidden">
          <Link href="/" className="font-cormorant font-semibold text-2xl text-[#141413]">
            The Saar Studio
          </Link>
          <Link href="/" className="text-xs text-[#786F64] hover:text-[#141413]">
            ← Back
          </Link>
        </div>

        {children}
      </div>
    </div>
  );
}
