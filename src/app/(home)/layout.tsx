import { Footer } from "@/components/shared/footer";
import { NavbarSnapshot } from "@/components/shared/navbar-snapshot";

interface HomeLayoutProps {
  children: React.ReactNode;
}

export default async function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <NavbarSnapshot />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
