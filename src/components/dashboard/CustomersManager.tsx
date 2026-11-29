"use client";

import { useEffect, useState, useTransition } from "react";
import {
  Download,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Users,
  CheckCircle2,
  Calendar,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminLanguage } from "@/hooks/useLanguage";
import { RewardRedeemDialog } from "@/components/shared/RewardRedeemDialog";
import type { Customer } from "@/types/database";

interface CustomersManagerProps {
  initialCustomers: Customer[];
  totalCustomers: number;
  isOwner: boolean;
}

export function CustomersManager({
  initialCustomers,
  totalCustomers,
  isOwner,
}: CustomersManagerProps) {
  const { lang } = useAdminLanguage();
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [total, setTotal] = useState(totalCustomers);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "regular" | "new" | "consent">("all");
  const [isPending, startTransition] = useTransition();

  // Search and filter with live fetch
  useEffect(() => {
    const handler = setTimeout(() => {
      startTransition(async () => {
        try {
          const params = new URLSearchParams();
          if (query.trim()) params.set("q", query.trim());
          if (filter !== "all") params.set("filter", filter);
          const res = await fetch(`/api/admin/customers?${params.toString()}`);
          if (!res.ok) return;
          const data = await res.json();
          setCustomers(data.customers || []);
          setTotal(data.total || 0);
        } catch {
          // ignore error
        }
      });
    }, 250);

    return () => clearTimeout(handler);
  }, [query, filter]);

  function getInitials(name: string): string {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (name[0] || "C").toUpperCase();
  }

  function getAvatarColor(name: string): string {
    const colors = [
      "bg-amber-500 text-white",
      "bg-emerald-500 text-white",
      "bg-sky-500 text-white",
      "bg-indigo-500 text-white",
      "bg-rose-500 text-white",
      "bg-purple-500 text-white",
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Users className="h-6 w-6 text-amber-600" />
              <span>{lang === "mr" ? "ग्राहक संबंध व लॉयल्टी CRM" : "Customer CRM & Loyalty"}</span>
            </h1>
            {isOwner ? (
              <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30">
                Owner View
              </Badge>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {lang === "mr"
              ? "नियमित ग्राहक, व्हिजिट संख्या, थेट WhatsApp संपर्क व रिवॉर्ड्स व्यवस्थापन."
              : "Manage regular guests, visit frequencies, one-tap WhatsApp contact, and rewards."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <RewardRedeemDialog lang={lang} />
          <a
            href="/api/admin/customers/export"
            download
            className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>{lang === "mr" ? "CSV एक्सपोर्ट" : "Export CSV"}</span>
          </a>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="border-border/60">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {lang === "mr" ? "एकूण ग्राहक" : "Total Guests"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="text-2xl font-black">{total}</div>
            <p className="text-[11px] text-muted-foreground">
              {lang === "mr" ? "डेटाबेसमध्ये नोंदणीकृत" : "In guest directory"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-amber-800 dark:text-amber-300">
              {lang === "mr" ? "नियमित ग्राहक (3+)" : "Regular Guests (3+)"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="text-2xl font-black text-amber-600">
              {customers.filter((c) => c.visits >= 3).length}
            </div>
            <p className="text-[11px] text-amber-700/80 dark:text-amber-300/80">
              {lang === "mr" ? "उच्च लॉयल्टी सदस्य" : "High return frequency"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
              {lang === "mr" ? "मार्केटिंग संमती" : "Marketing Consent"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="text-2xl font-black text-emerald-600">
              {customers.filter((c) => c.consent_marketing).length}
            </div>
            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
              {lang === "mr" ? "WhatsApp सूचनांसाठी तयार" : "Opted-in for WhatsApp"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {lang === "mr" ? "नवीन अतिथी" : "First Time Visitors"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <div className="text-2xl font-black">
              {customers.filter((c) => c.visits === 1).length}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {lang === "mr" ? "१ भेट असलेले ग्राहक" : "Single visit recorded"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter Toolbar */}
      <Card className="border-border/60">
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={
                  lang === "mr"
                    ? "नावाने किंवा फोन नंबरने शोधा..."
                    : "Search guests by name or phone..."
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9 text-sm"
              />
              {isPending && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={filter === "all" ? "default" : "outline"}
                onClick={() => setFilter("all")}
                className={`text-xs rounded-full ${
                  filter === "all" ? "bg-amber-600 text-white" : ""
                }`}
              >
                {lang === "mr" ? "सर्व (All)" : "All"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={filter === "regular" ? "default" : "outline"}
                onClick={() => setFilter("regular")}
                className={`text-xs rounded-full ${
                  filter === "regular" ? "bg-amber-600 text-white" : ""
                }`}
              >
                <Sparkles className="mr-1 h-3 w-3" />
                {lang === "mr" ? "नियमित (3+)" : "Regulars (3+)"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={filter === "new" ? "default" : "outline"}
                onClick={() => setFilter("new")}
                className={`text-xs rounded-full ${
                  filter === "new" ? "bg-amber-600 text-white" : ""
                }`}
              >
                {lang === "mr" ? "नवीन" : "New"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={filter === "consent" ? "default" : "outline"}
                onClick={() => setFilter("consent")}
                className={`text-xs rounded-full ${
                  filter === "consent" ? "bg-amber-600 text-white" : ""
                }`}
              >
                <MessageCircle className="mr-1 h-3 w-3" />
                {lang === "mr" ? "WhatsApp संमती" : "WhatsApp Opt-in"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customers Data Table */}
      <Card className="border-border/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/30">
              <tr>
                <th className="h-10 px-4 text-left font-semibold text-muted-foreground">{lang === "mr" ? "ग्राहक" : "Customer"}</th>
                <th className="h-10 px-4 text-left font-semibold text-muted-foreground">{lang === "mr" ? "फोन नंबर" : "Phone"}</th>
                <th className="h-10 px-4 text-center font-semibold text-muted-foreground">{lang === "mr" ? "व्हिजिट संख्या" : "Visits"}</th>
                <th className="h-10 px-4 text-left font-semibold text-muted-foreground">{lang === "mr" ? "शेवटची भेट" : "Last Visit"}</th>
                <th className="h-10 px-4 text-center font-semibold text-muted-foreground">{lang === "mr" ? "मार्केटिंग" : "Opt-in"}</th>
                <th className="h-10 px-4 text-right font-semibold text-muted-foreground">{lang === "mr" ? "थेट संपर्क" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Users className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="font-semibold text-sm">
                      {lang === "mr" ? "कोणताही ग्राहक सापडला नाही" : "No customers found"}
                    </p>
                    <p className="text-xs">
                      {lang === "mr"
                        ? "शोध क्वेरी बदला किंवा नवीन ऑर्डर्सची प्रतीक्षा करा."
                        : "Try adjusting your search terms or filters."}
                    </p>
                  </td>
                </tr>
              ) : (
                customers.map((c) => {
                  const cleanPhone = c.phone.replace(/[^\d]/g, "");
                  const waMessage = encodeURIComponent(
                    `Namaste ${c.name}, thank you for dining with us at SmartDine! We look forward to welcoming you back soon.`,
                  );

                  return (
                    <tr key={c.id} className="hover:bg-muted/40 transition-colors">
                      {/* Customer Name & Avatar */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold text-xs shadow-xs ${getAvatarColor(
                              c.name,
                            )}`}
                          >
                            {getInitials(c.name)}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-foreground">{c.name}</p>
                            <p className="text-[11px] text-muted-foreground">
                              ID: {c.id.slice(0, 8)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Phone Number (masked if non-owner) */}
                      <td className="p-4">
                        <span className="font-mono text-xs text-foreground/90 font-medium">
                          {c.phone}
                        </span>
                      </td>

                      {/* Visits Badge */}
                      <td className="p-4 text-center">
                        <Badge
                          variant={c.visits >= 3 ? "default" : "secondary"}
                          className={
                            c.visits >= 5
                              ? "bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-bold"
                              : c.visits >= 3
                              ? "bg-amber-600 text-white"
                              : ""
                          }
                        >
                          {c.visits >= 5 ? "⭐ VIP " : ""}
                          {c.visits} {c.visits === 1 ? "visit" : "visits"}
                        </Badge>
                      </td>

                      {/* Last Visit */}
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{new Date(c.last_visit).toLocaleDateString()}</span>
                        </div>
                      </td>

                      {/* Marketing Consent */}
                      <td className="p-4 text-center">
                        {c.consent_marketing ? (
                          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 text-[10px]">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Opted-in
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground text-[10px]">
                            No
                          </Badge>
                        )}
                      </td>

                      {/* Direct Contact Actions (Call & WhatsApp) */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`tel:${cleanPhone}`}
                            title="Call Customer"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-emerald-600 hover:bg-emerald-500/10 transition-colors"
                          >
                            <Phone className="h-4 w-4" />
                          </a>
                          <a
                            href={`https://wa.me/${cleanPhone}?text=${waMessage}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat on WhatsApp"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-green-600 hover:bg-green-500/10 transition-colors"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
