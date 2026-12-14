import { LoginPage } from "@/features/auth/components/LoginPage";
import { GuestOnly } from "@/features/auth/components/auth-guest-guard";
import { NavigationReady } from "@/components/navigation/navigation-ready";

export default function Login() {
  return (
    <>
      <NavigationReady />
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    </>
  );
}
