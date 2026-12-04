import { useAuth } from "@/context/AuthContext";

export function WelcomeBanner() {
  const { user, business, profile, signOut } = useAuth();

  if (!user) return null;

  const fullName =
    business?.owner_name ||
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Member";

  const company = business?.business_name ?? "";
  const accountType =
    business?.account_type ??
    (user.user_metadata?.account_type as string | undefined);
  const roleLabel = accountType === "provider" ? "Service Provider" : "Business";

  return (
    <div className="bg-emerald-deep pt-[4.5rem]">
      <div className="border-b border-emerald/20 bg-ivory">
        <div className="bg-emerald/10 px-4 py-3 text-emerald-deep">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-sm">
            <p>
              Hello, <span className="font-semibold">{fullName}</span> —{" "}
              <span className="rounded-full bg-emerald-deep px-2.5 py-0.5 text-xs font-medium text-ivory">
                {roleLabel}
              </span>
              {company ? <span className="ml-2 text-ink/70">({company})</span> : null}
            </p>
            <button
              type="button"
              onClick={() => void signOut()}
              className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
