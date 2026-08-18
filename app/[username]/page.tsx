// Server component wrapper — exports generateStaticParams for static export
// The actual rendering is done by the client component below
import { PublicProfilePage } from "./profile-page";

// Static params for GitHub Pages — dynamic routing handled client-side via 404 redirect trick
export function generateStaticParams() {
  // Return placeholder paths. The 404.html trick handles all other usernames.
  return [{ username: "_" }];
}

export default function Page({ params }: { params: Promise<{ username: string }> }) {
  return <PublicProfilePage params={params} />;
}
