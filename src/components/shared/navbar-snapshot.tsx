import { cookies } from "next/headers";
import { Navbar } from "./navbar";

export async function NavbarSnapshot() {
  const cookieStore = await cookies();

  const bookmarkCount = Number(cookieStore.get("bm_count")?.value ?? 0);
  const cartCount = Number(cookieStore.get("cart_count")?.value ?? 0);

  // Read auth state from cookies
  const isAuthenticated = cookieStore.get("is_authenticated")?.value === "true";
  const userName = cookieStore.get("user_name")?.value;
  const userEmail = cookieStore.get("user_email")?.value;
  const userImage = cookieStore.get("user_image")?.value;
  const userRole = cookieStore.get("user_role")?.value;
  return (
    <Navbar
      bookmarkCount={bookmarkCount}
      cartCount={cartCount}
      isAuthenticated={isAuthenticated}
      userName={userName}
      userEmail={userEmail}
      userImage={userImage}
      userRole={userRole}
    />
  );
}
