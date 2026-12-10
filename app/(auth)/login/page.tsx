import { LoginPage } from "@/features/auth/components/LoginPage";
import { NavigationReady } from "@/components/navigation/navigation-ready";

export default function Login() {
  return (
    <>
      <NavigationReady />
      <LoginPage />
    </>
  );
}
