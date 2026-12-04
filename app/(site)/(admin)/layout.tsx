import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getUserFromId } from "../../../app/actions/user-actions";
import { AppSidebar } from "../../../components/sidebar/app-sidebar";
import { ThemeProvider } from "../../../components/theme-provider";
import { Separator } from "../../../components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "../../../components/ui/sidebar";
import { auth } from "../../../lib/auth";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  } else {
    const user = await getUserFromId(session.user.id as string);
    if (!user) {
      redirect("/sign-in");
    } else if (!user.isAdmin) {
      redirect("/account");
    }
  }

  return (
    <ThemeProvider attribute="class" forcedTheme="light" disableTransitionOnChange>
      <SidebarProvider className="bg-[#FAF8F5] text-[#141413]">
        <AppSidebar />
        <SidebarInset className="min-h-screen bg-[#FAF8F5] text-[#141413]">
          <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 sm:px-6 border-b border-[#E6E0D6] bg-[#FAF8F5]/95 backdrop-blur-sm sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="-ml-1 text-[#3D3730] hover:bg-[#EFE9DF] hover:text-[#141413]" />
              <Separator orientation="vertical" className="h-4 bg-[#DDD5C7]" />
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#786F64] font-semibold">
                Atelier Studio Backstage
              </span>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#CFC7B9] bg-white text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF8F5] hover:border-[#141413] transition-colors"
            >
              <span>View Live Gallery</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </header>
          <main className="flex-1 p-4 sm:p-8 max-w-[1200px] w-full mx-auto">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </ThemeProvider>
  );
}
