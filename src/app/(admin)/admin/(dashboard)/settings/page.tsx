import { requireSession } from "@/lib/auth";
import { getSettings, getDefaultPriceTiers } from "@/lib/data";
import { SettingsForm } from "@/components/admin/settings-form";
import { HeroImageForm } from "@/components/admin/hero-image-form";
import { PasswordForm } from "@/components/admin/password-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await requireSession();
  const [settings, defaultTiers] = await Promise.all([
    getSettings(),
    getDefaultPriceTiers(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-ink-500">
          Default prices, contact details and the homepage headline.
        </p>
      </div>
      <HeroImageForm heroImage={settings.heroImage} />
      <SettingsForm settings={settings} defaultTiers={defaultTiers} />
      <PasswordForm email={session.email} />
    </div>
  );
}
