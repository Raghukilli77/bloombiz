import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthContext";
import { COUNTRIES, INDUSTRIES, SECTOR_SUBCATEGORIES } from "@/data/content";
import { cn } from "@/lib/cn";
import { navigate } from "@/lib/router";
import { formatSupabaseError, supabase } from "@/lib/supabase";
import { compact, required, validateEmail, validateList, validatePassword, validatePhone } from "@/lib/validation";
import type { Errors } from "@/lib/validation";

type AccountType = "business" | "provider";
type Field =
  | "company"
  | "name"
  | "email"
  | "phone"
  | "industry"
  | "subcategory"
  | "country"
  | "city"
  | "serviceArea"
  | "offerings"
  | "password"
  | "terms";

interface Props {
  initialType?: AccountType;
}

const COPY: Record<
  AccountType,
  {
    company: string;
    offeringsLabel: string;
    offeringsHint: string;
    aboutLabel: string;
    aboutHint: string;
  }
> = {
  business: {
    company: "Company name",
    offeringsLabel: "Products or services offered",
    offeringsHint: "Comma-separated (e.g., Corrugated boxes, compostable food trays, custom labels).",
    aboutLabel: "What are you looking for? (optional)",
    aboutHint: "For example: a cold-chain partner for Maharashtra, or a bookkeeping firm for a growing retailer.",
  },
  provider: {
    company: "Practice or agency name",
    offeringsLabel: "Core services & specialisms offered",
    offeringsHint: "Comma-separated (e.g., GST filing, statutory audit, export compliance).",
    aboutLabel: "Ideal client or partner need (optional)",
    aboutHint: "For example: food exporters needing FSSAI & customs advisory, or SMEs scaling across South India.",
  },
};

export function RegisterPage({ initialType = "business" }: Props) {
  const { refreshProfile } = useAuth();
  const [type, setType] = useState<AccountType>(initialType);
  const [values, setValues] = useState({
    company: "",
    name: "",
    email: "",
    phone: "",
    industry: "",
    subcategory: "",
    country: "India",
    city: "",
    serviceArea: "",
    address: "",
    offerings: "",
    about: "",
    password: "",
    terms: false,
  });
  const [errors, setErrors] = useState<Errors<Field>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [serverError, setServerError] = useState("");

  const subcategories = values.industry ? SECTOR_SUBCATEGORIES[values.industry] ?? [] : [];

  const set =
    (field: keyof typeof values) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const target = e.target as HTMLInputElement;
      const value = target.type === "checkbox" ? target.checked : target.value;

      setValues((v) => ({
        ...v,
        [field]: value,
        ...(field === "industry" ? { subcategory: "" } : {}),
      }));

      if (errors[field as Field]) {
        setErrors((prev) => ({ ...prev, [field as Field]: undefined }));
      }
      if (field === "industry" && errors.subcategory) {
        setErrors((prev) => ({ ...prev, subcategory: undefined }));
      }
    };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const found = compact<Field>({
      company: required(values.company, `Enter your ${type === "business" ? "company" : "practice"} name.`),
      name: required(values.name, "Enter your full name."),
      email: validateEmail(values.email),
      phone: validatePhone(values.phone),
      industry: required(values.industry, "Choose the sector that fits best."),
      subcategory: required(values.subcategory, "Choose a specific subcategory."),
      country: required(values.country, "Choose your country."),
      city: required(values.city, "Enter your primary city."),
      serviceArea: required(values.serviceArea, "Enter the cities or regions you serve."),
      offerings: validateList(values.offerings, "List at least one product or service you offer."),
      password: validatePassword(values.password),
      terms: values.terms ? undefined : "Accept the terms of use to create your account.",
    });

    setErrors(found);
    setServerError("");

    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`reg-${first}`)?.focus();
      return;
    }

    setStatus("submitting");

    try {
      // Match the selected sector to database categories (exact sector name first, with legacy fallback).
      const categoryMap: Record<string, string> = {
        "Manufacturing and Supply": "Manufacturing",
        "Logistics and Distribution": "Transportation",
        "Professional Services": "Professional Services",
        "Technology and Software": "Technology",
        "Marketing and Creative": "Professional Services",
        "Food and Hospitality": "Food & Beverage",
        "Construction and Real Estate": "Construction",
        "Health and Wellness": "Healthcare",
        "Education and Training": "Education",
        "Energy and Sustainability": "Manufacturing",
      };

      const fallbackName = categoryMap[values.industry];
      const candidateNames =
        fallbackName && fallbackName !== values.industry
          ? [values.industry, fallbackName]
          : [values.industry];

      const { data: categories, error: categoryError } = await supabase
        .from("categories")
        .select("id, name")
        .in("name", candidateNames);

      if (categoryError) throw categoryError;

      const category =
        categories?.find((c) => c.name === values.industry) ??
        categories?.[0];

      if (!category) {
        throw new Error(`Category "${values.industry}" was not found in Supabase.`);
      }

      // Create the authentication account.
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: {
          data: {
            full_name: values.name.trim(),
            phone: values.phone.trim(),
            account_type: type,
          },
        },
      });

      if (authError) throw authError;

      // A session is needed for the businesses table's owner-only RLS policy.
      if (!authData.session || !authData.user) {
        throw new Error(
          "Account created, but email confirmation is required before the business profile can be saved. For development, disable email confirmation in Supabase Auth settings, then test with a fresh email."
        );
      }

      // Save the business profile.
      const { data: business, error: businessError } = await supabase
        .from("businesses")
        .insert({
          owner_id: authData.user.id,
          category_id: category.id,
          business_name: values.company.trim(),
          owner_name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          city: values.city.trim(),
          country: values.country,
          address: values.address.trim() || null,
          description: values.about.trim() || null,
          service_area: values.serviceArea.trim(),
          account_type: type,
          subcategory: values.subcategory,
        })
        .select("id")
        .single();

      if (businessError) throw businessError;

      // Save each comma-separated offering as a service.
      const services = values.offerings
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .map((name) => ({
          business_id: business.id,
          name,
        }));

      const { error: servicesError } = await supabase
        .from("services")
        .insert(services);

      if (servicesError) throw servicesError;

      await refreshProfile();
      setStatus("done");
      navigate("#/");
    } catch (error) {
      console.error("Registration error:", error);
      setServerError(formatSupabaseError(error, "Registration failed. Please try again."));
      setStatus("idle");
    }
  };

  const copy = COPY[type];

  return (
    <AuthLayout
      title="Create your BloomBiz account"
      subtitle="Tell us who you are and what you offer. Complete profiles help BLOOM AI match you accurately."
      aside={{
        heading: "A verified network starts with a complete profile.",
        points: [
          "Profiles are reviewed before they go live",
          "You choose who sees your phone and address",
          "BLOOM AI never contacts anyone without your approval",
        ],
      }}
      footer={
        <>
          Already registered?{" "}
          <a href="#/login" className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep">
            Log in
          </a>
        </>
      }
    >
      {status === "done" ? (
        <div role="status" className="rounded-lg border border-emerald/40 bg-emerald/5 p-5 text-emerald-deep">
          <p className="font-medium">Thank you, {values.name.split(" ")[0] || "welcome"}.</p>
          <p className="mt-1 text-sm text-ink/70">
            Your profile for <span className="font-medium">{values.company}</span> ({values.subcategory},{" "}
            {values.city}) has been received for review. We will notify {values.email} once it is live.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-6">
          <fieldset>
            <legend className="mb-2 text-[0.92rem] font-medium text-emerald-deep">I am registering as</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["business", "A business"],
                  ["provider", "A service provider"],
                ] as const
              ).map(([id, label]) => (
                <label
                  key={id}
                  className={cn(
                    "flex h-12 cursor-pointer items-center justify-center rounded-lg border text-[0.95rem] font-medium transition-colors",
                    "focus-within:ring-2 focus-within:ring-gold/70",
                    type === id
                      ? "border-emerald-deep bg-emerald-deep text-ivory"
                      : "border-emerald-deep/25 text-emerald-deep hover:border-emerald-deep",
                  )}
                >
                  <input
                    type="radio"
                    name="account-type"
                    value={id}
                    checked={type === id}
                    onChange={() => setType(id)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <TextField
            id="reg-company"
            label={copy.company}
            autoComplete="organization"
            value={values.company}
            onChange={set("company")}
            error={errors.company}
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id="reg-name"
              label="Your full name"
              autoComplete="name"
              value={values.name}
              onChange={set("name")}
              error={errors.name}
            />
            <TextField
              id="reg-phone"
              label="Phone / WhatsApp number"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="+91 98765 43210"
              value={values.phone}
              onChange={set("phone")}
              error={errors.phone}
            />
          </div>

          <TextField
            id="reg-email"
            label="Work email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@company.com"
            value={values.email}
            onChange={set("email")}
            error={errors.email}
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <SelectField
              id="reg-industry"
              label="Parent sector"
              value={values.industry}
              onChange={set("industry")}
              error={errors.industry}
            >
              <option value="">Select a sector</option>
              {INDUSTRIES.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </SelectField>

            <SelectField
              id="reg-subcategory"
              label="Subcategory / specialism"
              value={values.subcategory}
              onChange={set("subcategory")}
              disabled={!values.industry}
              error={errors.subcategory}
            >
              <option value="">{values.industry ? "Select a subcategory" : "Select sector first"}</option>
              {subcategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <SelectField
              id="reg-country"
              label="Country"
              value={values.country}
              onChange={set("country")}
              error={errors.country}
            >
              <option value="">Select a country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectField>

            <TextField
              id="reg-city"
              label="Primary city"
              autoComplete="address-level2"
              placeholder="e.g., Kakinada, Hyderabad, Pune"
              value={values.city}
              onChange={set("city")}
              error={errors.city}
            />
          </div>

          <TextField
            id="reg-serviceArea"
            label="Service locations / coverage area"
            placeholder="e.g., East Godavari, Andhra Pradesh, or Pan-India"
            value={values.serviceArea}
            onChange={set("serviceArea")}
            error={errors.serviceArea}
          />

          <TextField
            id="reg-address"
            label="Business address (optional)"
            autoComplete="street-address"
            placeholder="Street, industrial estate, or clinic landmark"
            value={values.address}
            onChange={set("address")}
          />

          <TextAreaField
            id="reg-offerings"
            label={copy.offeringsLabel}
            hint={copy.offeringsHint}
            value={values.offerings}
            onChange={set("offerings")}
            error={errors.offerings}
            maxLength={500}
          />

          <TextAreaField
            id="reg-about"
            label={copy.aboutLabel}
            hint={copy.aboutHint}
            value={values.about}
            onChange={set("about")}
            maxLength={400}
          />

          <TextField
            id="reg-password"
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="Use at least 8 characters."
            value={values.password}
            onChange={set("password")}
            error={errors.password}
          />

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-[0.95rem] text-ink/80">
              <input
                id="reg-terms"
                type="checkbox"
                checked={values.terms}
                onChange={set("terms")}
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? "reg-terms-error" : undefined}
                className="mt-1 h-4 w-4 flex-none accent-emerald"
              />
              <span>
                I agree to the{" "}
                <a href="#/terms" className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep">
                  BloomBiz terms of use
                </a>{" "}
                and{" "}
                <a href="#/privacy" className="font-medium text-emerald underline underline-offset-4 hover:text-emerald-deep">
                  privacy policy
                </a>
                .
              </span>
            </label>
            {errors.terms ? (
              <p id="reg-terms-error" role="alert" className="mt-2 text-sm font-medium text-[#9B2C2C]">
                {errors.terms}
              </p>
            ) : null}
          </div>

          {serverError && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {serverError}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={status === "submitting"}>
            {status === "submitting" ? "Creating account" : "Create account"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}