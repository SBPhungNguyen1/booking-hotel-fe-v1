import { RegisterPage } from "@/features/auth/components/RegisterPage";
import { GuestOnly } from "@/features/auth/components/auth-guest-guard";

export default function Register() {
  return (
    <GuestOnly>
      <RegisterPage />
    </GuestOnly>
  );
}
