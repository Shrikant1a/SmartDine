"use client";

import Link from "next/link";
import {
  Camera,
  ExternalLink,
  MapPin,
  MessageCircle,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ServicesBlockProps {
  restaurantName?: string;
  lang?: "en" | "mr";
  className?: string;
}

export function ServicesBlock({
  restaurantName = "SmartDine Bistro",
  lang = "en",
  className = "",
}: ServicesBlockProps) {
  const links = [
    {
      title: lang === "mr" ? "डिजिटल मेनू" : "View Menu",
      desc: lang === "mr" ? "सर्व पदार्थ व किंमती" : "Explore dishes",
      href: "/menu",
      icon: UtensilsCrossed,
      color: "text-amber-600 bg-amber-500/10 border-amber-500/30",
    },
    {
      title: lang === "mr" ? "Google रिव्ह्यू" : "Google Review",
      desc: lang === "mr" ? "५ स्टार रेटिंग द्या" : "Rate us 5 stars",
      href: "https://maps.google.com",
      icon: Star,
      color: "text-yellow-600 bg-yellow-500/10 border-yellow-500/30",
      external: true,
    },
    {
      title: lang === "mr" ? "Instagram" : "Instagram",
      desc: lang === "mr" ? "नवीन ऑफर्स व पोस्ट" : "Follow @smartdine",
      href: "https://instagram.com",
      icon: Camera,
      color: "text-pink-600 bg-pink-500/10 border-pink-500/30",
      external: true,
    },
    {
      title: lang === "mr" ? "दिशा / मार्ग" : "Get Directions",
      desc: lang === "mr" ? "Google Maps वर शोधा" : "Find on Google Maps",
      href: "https://maps.google.com",
      icon: MapPin,
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30",
      external: true,
    },
    {
      title: lang === "mr" ? "WhatsApp मदत" : "WhatsApp",
      desc: lang === "mr" ? "थेट चॅट करा" : "Chat with us",
      href: "https://wa.me/919822012345",
      icon: MessageCircle,
      color: "text-green-600 bg-green-500/10 border-green-500/30",
      external: true,
    },
  ];

  return (
    <Card className={`border-border/60 ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold flex items-center justify-between">
          <span>{lang === "mr" ? "रेस्टॉरंट सेवा व सोशल लिंक्स" : "Services & Social Links"}</span>
          <span className="text-xs font-normal text-muted-foreground">{restaurantName}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {links.map((link) => {
            const Icon = link.icon;
            const content = (
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl border bg-card hover:bg-muted/50 transition-all hover:scale-[1.02] text-left">
                <div className={`p-2 rounded-lg border ${link.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate flex items-center gap-1">
                    <span>{link.title}</span>
                    {link.external && <ExternalLink className="h-2.5 w-2.5 text-muted-foreground" />}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">{link.desc}</p>
                </div>
              </div>
            );

            return link.external ? (
              <a
                key={link.title}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {content}
              </a>
            ) : (
              <Link key={link.title} href={link.href}>
                {content}
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
