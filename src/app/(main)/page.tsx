import { redirect } from "next/navigation";

// "/" has no content of its own. src/proxy.ts sends signed-in users to
// /services and everyone else to /login; this is a fallback.
export default function Home() {
  redirect("/services");
}
