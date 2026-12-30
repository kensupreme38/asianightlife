import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import ClientLayout from "@/components/layout/ClientLayout";
import { RootShell } from "@/components/layout/RootShell";
import { staticParamsForLocales } from "@/lib/i18n-static-params";
import { localeToHtmlLang } from "@/lib/seo";

export function generateStaticParams() {
  return staticParamsForLocales();
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = (await import(`../../../messages/${locale}.json`)).default;

  return (
    <RootShell lang={localeToHtmlLang(locale)}>
      <NextIntlClientProvider messages={messages} locale={locale}>
        <ClientLayout>{children}</ClientLayout>
      </NextIntlClientProvider>
    </RootShell>
  );
}
