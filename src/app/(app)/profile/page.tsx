import { ProfileForm } from "@/components/profile-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getProfile } from "@/lib/auth";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  const profile = await getProfile();

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">
          {welcome ? "Let's set up your profile" : "My profile"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {welcome
            ? "Tell us how to reach you. You can add your pets next."
            : "Keep your contact details up to date so we can reach you."}
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Contact details</CardTitle>
          <CardDescription>
            Your name, phone and address are shared with the salon for your
            bookings and pickups.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            profile={profile}
            redirectTo={welcome ? "/pets/new?welcome=1" : undefined}
          />
        </CardContent>
      </Card>
    </div>
  );
}
