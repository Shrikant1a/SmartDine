"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  BarChart3,
  ChefHat,
  ClipboardCheck,
  Grid3X3,
  LayoutDashboard,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WebsiteIntroSplash } from "@/components/home/WebsiteIntroSplash";
import { HomeMobileDrawer } from "@/components/home/HomeMobileDrawer";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { RestivoLogo } from "@/components/shared/RestivoLogo";
import { Footer } from "@/components/layout/Footer";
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

function subscribeIntro(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getIntroSeenSnapshot(): boolean {
  try {
    return sessionStorage.getItem("restivo_intro_seen") === "1" || sessionStorage.getItem("smartdine_intro_seen") === "1";
  } catch {
    return false;
  }
}

function getIntroSeenServerSnapshot(): boolean {
  return false;
}

export function HomeClientView({
  restaurant,
}: {
  restaurant: HomeRestaurantData | null;
}) {
  const introSeen = useSyncExternalStore(
    subscribeIntro,
    getIntroSeenSnapshot,
    getIntroSeenServerSnapshot,
  );
  const [splashDismissed, setSplashDismissed] = useState(false);
  const splashFinished = introSeen || splashDismissed;
  const { lang } = useLanguage();

  function handleSplashComplete() {
    setSplashDismissed(true);
    try {
      sessionStorage.setItem("restivo_intro_seen", "1");
    } catch {
      // ignore
    }
  }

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

  const capabilities = [
    {
      icon: QrCode,
      title: lang === "mr" ? "१. QR कोड ऑर्डरिंग" : "1. QR Code Ordering",
      description:
        lang === "mr"
          ? "टेबलवर सुरक्षित QR स्कॅन करून थेट ग्राहक ऑर्डर आणि डिजिटल बिलिंग."
          : "Instant table-verified QR scans with live order placement and digital menu access.",
      color: "text-teal-600 bg-teal-500/10 border-teal-500/20",
    },
    {
      icon: UtensilsCrossed,
      title: lang === "mr" ? "२. डिजिटल मेनू व्यवस्थापन" : "2. Digital Menu Management",
      description:
        lang === "mr"
          ? "किंमती, फोटो, पदार्थ उपलब्धता आणि विशेष डिशेस क्षणात अपडेट करा."
          : "Full real-time control over dishes, prices, categories, tags, and stock availability.",
      color: "text-blue-600 bg-blue-500/10 border-blue-500/20",
    },
    {
      icon: Activity,
      title: lang === "mr" ? "३. रिअल-टाइम ऑर्डर ट्रॅकिंग" : "3. Real-Time Order Tracking",
      description:
        lang === "mr"
          ? "स्वीकारल्यापासून तयार होईपर्यंत ऑर्डरची थेट प्रगती ग्राहकांना दिसते."
          : "Live lifecycle tracking across placed, preparing, ready, served, and settled stages.",
      color: "text-sky-600 bg-sky-500/10 border-sky-500/20",
    },
    {
      icon: ChefHat,
      title: lang === "mr" ? "४. किचन डिस्प्ले सिस्टम (KDS)" : "4. Kitchen Display System",
      description:
        lang === "mr"
          ? "ऑटो ऑडिओ अलर्ट्स आणि टोकनसह शेफसाठी डिजिटल कुकिंग स्क्रीन."
          : "Paperless kitchen screen with live audio alerts, table tokens, and order ticket queues.",
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      icon: Grid3X3,
      title: lang === "mr" ? "५. टेबल व्यवस्थापन" : "5. Table Management",
      description:
        lang === "mr"
          ? "टेबल ऑक्युपन्सी स्थिती, QR टोकन्स आणि तात्काळ टेबल रीसेट सुविधा."
          : "Visual table layout, seating capacity, real-time occupancy status, and one-click table resets.",
      color: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      icon: Users,
      title: lang === "mr" ? "६. वेटर व स्टाफ समन्वय" : "6. Waiter & Staff Management",
      description:
        lang === "mr"
          ? "वेटर कॉल सूचना, टेबल सेवा विनंत्या आणि कॅश पेमेंट व्यवस्थापन."
          : "Staff role assignments, instant waiter call notifications, and table assistance workflows.",
      color: "text-purple-600 bg-purple-500/10 border-purple-500/20",
    },
    {
      icon: BarChart3,
      title: lang === "mr" ? "७. रेस्टॉरंट अ‍ॅनालिटिक्स" : "7. Restaurant Analytics",
      description:
        lang === "mr"
          ? "दररोजची विक्री, सरासरी बिल, लोकप्रिय पदार्थ आणि थेट एक्सपोर्ट अहवाल."
          : "Daily revenue, completed orders, average order values, and automated daily Excel reports.",
      color: "text-teal-600 bg-teal-500/10 border-teal-500/20",
    },
    {
      icon: LayoutDashboard,
      title: lang === "mr" ? "८. सेंट्रलाइज्ड ॲडमिन डॅशबोर्ड" : "8. Centralized Admin Dashboard",
      description:
        lang === "mr"
          ? "सर्व ऑपरेशन्स, कर्मचारी व्यवस्थापन आणि सुरक्षित सेटिंग्स एकाच ठिकाणी."
          : "Unified control room with RBAC, secure Supabase authentication, and live operational stats.",
      color: "text-blue-600 bg-blue-500/10 border-blue-500/20",
    },
  ];

  return (
    <>
      {/* Intro Splash */}
      {!splashFinished && (
        <WebsiteIntroSplash
          restaurantName={hotelName}
          logoUrl={hotelImage}
          description={hotelDesc}
          address={hotelAddress}
          onFinished={handleSplashComplete}
        />
      )}

      {/* Main Website */}
      <div
        className={`min-h-screen bg-background transition-opacity duration-700 ease-out ${
          splashFinished ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Navigation Bar */}
        <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur-md shadow-xs">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <HomeMobileDrawer hotelName={hotelName} />
              <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-90">
                <RestivoLogo size="sm" showWordmark={true} />
                <span className="hidden sm:inline-block h-4 w-px bg-border" />
                <span className="hidden sm:inline-block text-xs font-semibold text-muted-foreground truncate max-w-[160px]">
                  {hotelName}
                </span>
              </Link>
            </div>

            {/* Mobile right-side hotel badge */}
            <span className="inline-flex items-center rounded-full border border-teal-500/25 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 dark:text-teal-300 md:hidden truncate max-w-[140px]">
              {hotelName}
            </span>

            {/* Desktop Controls */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle variant="pill" />
              <LanguageSwitcher variant="pill" />
              <Link
                href="/login?redirect=/admin"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {lang === "mr" ? "ॲडमिन / मालक लॉगिन" : "Admin / Owner Sign In"}
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14 space-y-16">
          {/* Hero Section */}
          <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-teal-500/30 bg-teal-500/10 text-teal-800 dark:text-teal-300 font-semibold px-3 py-1">
                  <Sparkles className="mr-1.5 h-3.5 w-3.5 text-teal-600" />
                  RESTIVO
                </Badge>
                {restaurant?.is_open !== false ? (
                  <Badge className="bg-emerald-600 text-white font-medium">
                    {lang === "mr" ? "रेस्टॉरंट सुरू आहे" : "Open for Dining"}
                  </Badge>
                ) : null}
              </div>

              <div className="space-y-2">
                <h1 className="text-4xl font-black tracking-tight sm:text-6xl text-foreground">
                  RESTIVO
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-teal-600 dark:text-teal-400">
                  One Platform. Complete Restaurant Control.
                </p>
              </div>

              <p className="text-base text-muted-foreground sm:text-lg leading-relaxed max-w-xl">
                {lang === "mr"
                  ? "डिजिटल मेनू, QR आधारित ऑर्डरिंग, थेट किचन ऑपरेशन्स, टेबल व्यवस्थापन आणि अखंड कर्मचारी समन्वयासह आपले रेस्टॉरंट अधिक स्मार्टपणे चालवा."
                  : "Manage your restaurant smarter with digital menus, QR-based ordering, real-time kitchen operations, table management, and seamless staff coordination."}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#portals"
                  className={buttonVariants({
                    size: "lg",
                    className: "bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-md shadow-teal-600/20",
                  })}
                >
                  {lang === "mr" ? "सुरू करा" : "Get Started"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
                <a
                  href="#capabilities"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "border-border hover:bg-muted font-semibold",
                  })}
                >
                  {lang === "mr" ? "वैशिष्ट्ये पहा" : "Explore Features"}
                </a>
              </div>

              {/* Restaurant Address & Contact Meta */}
              <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-border/60 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-teal-600" />
                  <span>{hotelAddress}</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Phone className="h-3.5 w-3.5 text-blue-600" />
                  <span>{hotelPhone}</span>
                </div>
              </div>
            </div>

            {/* Showcase Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-teal-500/20 shadow-2xl bg-card">
                <div className="relative h-72 sm:h-96 w-full">
                  <Image
                    src={hotelImage}
                    alt={hotelName}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="rounded-full bg-teal-500/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Live Dining
                    </span>
                    <p className="font-bold text-xl leading-tight mt-1.5">{hotelName}</p>
                    <p className="text-xs text-white/80 line-clamp-2 mt-1">
                      {hotelDesc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Access Portals */}
          <section id="portals" className="space-y-4 pt-2 scroll-mt-20">
            <div className="space-y-1">
              <h2 className="text-xl font-bold tracking-tight">
                {lang === "mr" ? "थेट ऑपरेशन्स आणि पोर्टल्स" : "Live Portals & Access Points"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {lang === "mr"
                  ? "ग्राहक व कर्मचाऱ्यांसाठी स्वतंत्र सुरक्षित सुविधा"
                  : "Dedicated, role-protected workflows for customers and staff"}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="hover:border-teal-600/40 transition-colors">
                <CardHeader className="pb-2">
                  <QrCode className="mb-2 h-6 w-6 text-teal-600" />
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
                  <Link href="/menu" className="text-xs font-semibold text-teal-600 hover:underline">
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

          {/* Section: 8 Core Capabilities */}
          <section id="capabilities" className="space-y-6 pt-4 scroll-mt-20">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <Badge variant="outline" className="border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-400 font-semibold">
                {lang === "mr" ? "प्लॅटफॉर्म वैशिष्ट्ये" : "Restivo Capabilities"}
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {lang === "mr" ? "रेस्टॉरंटसाठी संपूर्ण नियंत्रण" : "Everything You Need to Run Your Restaurant"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {lang === "mr"
                  ? "ग्राहकांच्या ऑर्डरिंगपासून किचन व व्यवस्थापनापर्यंत प्रत्येक काम सुलभ आणि स्वयंचलित."
                  : "From contactless customer ordering to kitchen workflows and analytics, unified under one roof."}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {capabilities.map((cap, i) => {
                const IconComponent = cap.icon;
                return (
                  <Card key={i} className="hover:border-teal-500/40 hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <div className={`mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl border ${cap.color}`}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-sm sm:text-base font-bold">
                        {cap.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-xs leading-relaxed">
                        {cap.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* Security & Verification Banner */}
          <div className="flex items-center gap-3 rounded-2xl border bg-card p-4 text-xs text-muted-foreground shadow-xs">
            <ShieldCheck className="h-5 w-5 shrink-0 text-teal-600" />
            <span>
              {lang === "mr"
                ? "सर्व ऑर्डर्स आणि कर्मचारी पोर्टल्स Supabase Auth, RBAC व सुरक्षित Row Level Security द्वारे संरक्षित आहेत."
                : "Every staff route is guarded by Supabase Auth, server-side RBAC checks, and PostgreSQL Row Level Security."}
            </span>
          </div>
        </main>

        {/* Global Website Footer */}
        <Footer />
      </div>
    </>
  );
}
