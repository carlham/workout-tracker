import { Dashboard } from "@/features/dashboard";

// Content depends on the signed-in user and is rendered in the browser, so there is no instant shell to validate
export const instant = false;

export default function HomePage() {
  return <Dashboard />;
}
