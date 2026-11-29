"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChefHat,
  ClipboardCheck,
  LayoutDashboard,
  MapPin,
  Phone,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WebsiteIntroSplash } from "@/components/home/WebsiteIntroSplash";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { useLanguage } from "@/hooks/useLanguage";

interface HomeRestaurantData {
  name: string;
  slug?: string | null;
  logo_url?: string | null;
  description?: string | null;
  address?: string | null;
  phone?: string | null;
  is_open?: boolean;
}

export function HomeClientView({
  restaurant,
}: {
  restaurant: HomeRestaurantData | null;
}) {
  const [splashFinished, setSplashFinished] = useState(false);
  const { lang } = useLanguage();

  const hotelName = restaurant?.name || "Shri Hotel";
  const hotelDesc =
    restaurant?.description ||
    (lang === "mr"
      ? "ताजे व रुचकर पदार्थ, तत्पर सेवा आणि डिजिटल टेबल ऑर्डरिंग."
      : "Contemporary kitchen with freshly crafted dishes and smart table ordering.");
  const hotelAddress = restaurant?.address || "12 MG Road, Indiranagar, Bengaluru";
  const hotelPhone = restaurant?.phone || "+91 80 4123 5678";
  const hotelImage =
    restaurant?.logo_url && !restaurant.logo_url.includes(".htm")
      ? restaurant.logo_url
      : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&auto=format&fit=crop&q=80";

  return (
    <>
      {/* Step 1 & 2: Smooth Logo, Hotel Name & Image Intro Splash */}
      {!splashFinished && (
        <WebsiteIntroSplash
          restaurantName={hotelName}
          logoUrl={hotelImage}
          description={hotelDesc}
          address={hotelAddress}
          onFinished={() => setSplashFinished(true)}
        />
      )}

      {/* Main Website - Reveals smoothly after splash */}
      <div
        className={`min-h-screen bg-gradient-to-b from-amber-50/40 via-background to-background transition-opacity duration-700 ease-out ${
          splashFinished ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Navigation Bar */}
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur shadow-xs">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-90">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white shadow-xs">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <div>
                <span className="font-bold tracking-tight text-base sm:text-lg block leading-none">
                  {hotelName}
                </span>
                <span className="text-[11px] text-muted-foreground font-medium">
                  {lang === "mr" ? "डिजिटल डायनिंग आणि ऑर्डर्स" : "Digital Dining & Ordering"}
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              <LanguageSwitcher variant="pill" />
              <Link
                href="/login"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {lang === "mr" ? "कर्मचारी लॉगिन" : "Staff Sign In"}
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14 space-y-12">
          {/* Hero Section */}
          <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                  <Sparkles className="mr-1 h-3 w-3 text-amber-600" />
                  {lang === "mr" ? "स्मार्ट रेस्टॉरंट प्लॅटफॉर्म" : "Smart Restaurant Platform"}
                </Badge>
                {restaurant?.is_open !== false ? (
                  <Badge className="bg-emerald-600 text-white">
                    {lang === "mr" ? "किचन सुरू आहे" : "Open for Dining"}
                  </Badge>
                ) : null}
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-foreground">
                {lang === "mr" ? (
                  <>
                    <span className="text-amber-600">{hotelName}</span> मध्ये आपले स्वागत आहे!
                  </>
                ) : (
                  <>
                    Welcome to <span className="text-amber-600">{hotelName}</span>
                  </>
                )}
              </h1>

              <p className="text-base text-muted-foreground sm:text-lg max-w-xl">
                {hotelDesc}
              </p>

              <div className="flex flex-col gap-2 pt-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-amber-600" />
                  <span>{hotelAddress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-amber-600" />
                  <span>{hotelPhone}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-3">
                <Link
                  href="/menu"
                  className={buttonVariants({
                    size: "lg",
                    className: "bg-amber-600 text-white hover:bg-amber-700 shadow-md font-semibold text-sm",
                  })}
                >
                  <UtensilsCrossed className="mr-2 h-4 w-4" />
                  {lang === "mr" ? "डिजिटल मेनू पहा" : "View Digital Menu"}
                </Link>

                <button
                  type="button"
                  onClick={() => setSplashFinished(false)}
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "gap-1.5 text-xs font-semibold",
                  })}
                >
                  <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
                  <span>{lang === "mr" ? "पुन्हा ॲनिमेशन पहा" : "Replay Intro"}</span>
                </button>
              </div>
            </div>

            {/* Hotel Showcase Image */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-amber-500/20 shadow-2xl bg-card">
                <div className="relative h-64 sm:h-80 w-full">
                  <Image
                    src={hotelImage}
                    alt={hotelName}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="font-bold text-lg leading-tight">{hotelName}</p>
                    <p className="text-xs text-white/80 line-clamp-1 mt-0.5">
                      {lang === "mr" ? "उत्कृष्ट जेवण आणि तत्पर सेवा" : "Fresh Food & Seamless Ordering"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Access Portals */}
          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold tracking-tight">
                {lang === "mr" ? "रेस्टॉरंट सेवा आणि पोर्टल्स" : "Restaurant Services & Portals"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {lang === "mr"
                  ? "ग्राहक व कर्मचाऱ्यांसाठी स्वतंत्र सुरक्षित सुविधा"
                  : "Dedicated, role-protected workflows for customers and staff"}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="hover:border-amber-600/40 transition-colors">
                <CardHeader className="pb-2">
                  <QrCode className="mb-2 h-6 w-6 text-amber-600" />
                  <CardTitle className="text-base">
                    {lang === "mr" ? "ग्राहक QR मेनू" : "Customer QR App"}
                  </CardTitle>
                  <CardDescription>
                    {lang === "mr"
                      ? "टेबलवरून थेट मेनू पहा आणि ऑर्डर द्या"
                      : "Table-verified digital menu & live tracking"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/menu" className="text-xs font-semibold text-amber-600 hover:underline">
                    {lang === "mr" ? "मेनू उघडा →" : "Explore Menu →"}
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:border-emerald-600/40 transition-colors">
                <CardHeader className="pb-2">
                  <ChefHat className="mb-2 h-6 w-6 text-emerald-600" />
                  <CardTitle className="text-base">
                    {lang === "mr" ? "किचन डिस्प्ले (KDS)" : "Kitchen Display"}
                  </CardTitle>
                  <CardDescription>
                    {lang === "mr"
                      ? "थेट ऑर्डर स्वीकारणे आणि ऑडिओ अलर्ट्स"
                      : "Live cooking order board & sound alerts"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/kitchen" className="text-xs font-semibold text-emerald-600 hover:underline">
                    {lang === "mr" ? "किचन पोर्टल उघडा →" : "Open KDS Portal →"}
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:border-purple-600/40 transition-colors">
                <CardHeader className="pb-2">
                  <ClipboardCheck className="mb-2 h-6 w-6 text-purple-600" />
                  <CardTitle className="text-base">
                    {lang === "mr" ? "वेटर सेवा" : "Waiter Service"}
                  </CardTitle>
                  <CardDescription>
                    {lang === "mr"
                      ? "टेबल कॉल्स, पाणी/बिल विनंती व्यवस्थापन"
                      : "Table assistance & cash payment workflow"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/waiter" className="text-xs font-semibold text-purple-600 hover:underline">
                    {lang === "mr" ? "वेटर पोर्टल उघडा →" : "Open Waiter Portal →"}
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:border-blue-600/40 transition-colors">
                <CardHeader className="pb-2">
                  <LayoutDashboard className="mb-2 h-6 w-6 text-blue-600" />
                  <CardTitle className="text-base">
                    {lang === "mr" ? "मालक / ॲडमिन" : "Owner Admin"}
                  </CardTitle>
                  <CardDescription>
                    {lang === "mr"
                      ? "थेट विक्री, मेनू, QR आणि अहवाल"
                      : "Menu, tables, QR codes, staff & analytics"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/admin" className="text-xs font-semibold text-blue-600 hover:underline">
                    {lang === "mr" ? "डॅशबोर्ड उघडा →" : "Open Admin Dashboard →"}
                  </Link>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Security & Verification Banner */}
          <div className="flex items-center gap-3 rounded-2xl border bg-card p-4 text-xs text-muted-foreground shadow-xs">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              {lang === "mr"
                ? "सर्व ऑर्डर्स आणि कर्मचारी पोर्टल्स Supabase Auth, RBAC व सुरक्षित Row Level Security द्वारे संरक्षित आहेत."
                : "Every staff route is guarded by Supabase Auth, server-side RBAC checks, and PostgreSQL Row Level Security."}
            </span>
          </div>
        </main>
      </div>
    </>
  );
}
