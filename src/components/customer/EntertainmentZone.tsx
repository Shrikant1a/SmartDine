"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Camera,
  ExternalLink,
  Film,
  Music2,
  Newspaper,
  Play,
  Sparkles,
  Tv,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Language } from "@/lib/i18n/customer";

type EntertainmentSection = "music" | "instagram" | "news" | "videos" | null;
type NewsCategory = "all" | "marathi" | "english" | "hindi" | "business";

interface SpotifyCollection {
  id: string;
  titleEn: string;
  titleMr: string;
  subtitleEn: string;
  subtitleMr: string;
  url: string;
}

const SPOTIFY_COLLECTIONS: SpotifyCollection[] = [
  {
    id: "home",
    titleEn: "Open Spotify Home",
    titleMr: "स्पॉटिफाय मुख्य पृष्ठ उघडा",
    subtitleEn: "Browse your playlists & podcasts",
    subtitleMr: "तुमच्या आवडत्या प्लेलिस्ट आणि गाणी ऐका",
    url: "https://open.spotify.com/",
  },
  {
    id: "bollywood",
    titleEn: "Bollywood & Hindi Hits",
    titleMr: "बॉलिवूड आणि हिंदी हिट्स",
    subtitleEn: "Popular dining & trending tracks",
    subtitleMr: "सध्याची लोकप्रिय हिंदी गाणी",
    url: "https://open.spotify.com/search/bollywood%20hits",
  },
  {
    id: "marathi",
    titleEn: "Marathi Top Songs",
    titleMr: "मराठी सुपरहिट गाणी",
    subtitleEn: "Classic & trending Marathi music",
    subtitleMr: "लोकप्रिय मराठी गाणी आणि संगीत",
    url: "https://open.spotify.com/search/marathi%20songs",
  },
  {
    id: "lofi",
    titleEn: "Lo-Fi & Chill Cafe",
    titleMr: "लो-फाय आणि शांत संगीत",
    subtitleEn: "Relaxing ambient & instrumental beats",
    subtitleMr: "जेवणासोबत शांत आणि मधुर संगीत",
    url: "https://open.spotify.com/search/lofi%20chill",
  },
];

interface NewsChannel {
  id: string;
  name: string;
  shortCode: string;
  category: Exclude<NewsCategory, "all">;
  categoryLabelEn: string;
  categoryLabelMr: string;
  websiteUrl: string;
  youtubeUrl: string;
  accentClass: string;
}

const NEWS_CHANNELS: NewsChannel[] = [
  {
    id: "abp-majha",
    name: "ABP Majha",
    shortCode: "AM",
    category: "marathi",
    categoryLabelEn: "Marathi News",
    categoryLabelMr: "मराठी बातम्या",
    websiteUrl: "https://marathi.abplive.com/",
    youtubeUrl: "https://www.youtube.com/@abpmajhatv",
    accentClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  {
    id: "zee-24-taas",
    name: "Zee 24 Taas",
    shortCode: "Z24",
    category: "marathi",
    categoryLabelEn: "Marathi News",
    categoryLabelMr: "मराठी बातम्या",
    websiteUrl: "https://zeenews.india.com/marathi",
    youtubeUrl: "https://www.youtube.com/@zee24taas",
    accentClass: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    id: "tv9-marathi",
    name: "TV9 Marathi",
    shortCode: "TV9",
    category: "marathi",
    categoryLabelEn: "Marathi News",
    categoryLabelMr: "मराठी बातम्या",
    websiteUrl: "https://www.tv9marathi.com/",
    youtubeUrl: "https://www.youtube.com/@TV9MarathiLive",
    accentClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  },
  {
    id: "ndtv",
    name: "NDTV 24x7",
    shortCode: "NDTV",
    category: "english",
    categoryLabelEn: "English News",
    categoryLabelMr: "इंग्रजी बातम्या",
    websiteUrl: "https://www.ndtv.com/",
    youtubeUrl: "https://www.youtube.com/@NDTV",
    accentClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  },
  {
    id: "india-today",
    name: "India Today",
    shortCode: "IT",
    category: "english",
    categoryLabelEn: "English News",
    categoryLabelMr: "इंग्रजी बातम्या",
    websiteUrl: "https://www.indiatoday.in/",
    youtubeUrl: "https://www.youtube.com/@indiatoday",
    accentClass: "bg-red-500/15 text-red-400 border-red-500/30",
  },
  {
    id: "bbc-news",
    name: "BBC News",
    shortCode: "BBC",
    category: "english",
    categoryLabelEn: "English News",
    categoryLabelMr: "इंग्रजी बातम्या",
    websiteUrl: "https://www.bbc.com/news",
    youtubeUrl: "https://www.youtube.com/@BBCNews",
    accentClass: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  },
  {
    id: "aaj-tak",
    name: "Aaj Tak",
    shortCode: "AT",
    category: "hindi",
    categoryLabelEn: "Hindi News",
    categoryLabelMr: "हिंदी बातम्या",
    websiteUrl: "https://www.aajtak.in/",
    youtubeUrl: "https://www.youtube.com/@aajtak",
    accentClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  {
    id: "abp-news",
    name: "ABP News",
    shortCode: "ABP",
    category: "hindi",
    categoryLabelEn: "Hindi News",
    categoryLabelMr: "हिंदी बातम्या",
    websiteUrl: "https://www.abplive.com/",
    youtubeUrl: "https://www.youtube.com/@ABPNews",
    accentClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  {
    id: "cnbc-tv18",
    name: "CNBC-TV18",
    shortCode: "CNBC",
    category: "business",
    categoryLabelEn: "Business News",
    categoryLabelMr: "बिझनेस बातम्या",
    websiteUrl: "https://www.cnbctv18.com/",
    youtubeUrl: "https://www.youtube.com/@cnbctv18",
    accentClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  {
    id: "moneycontrol",
    name: "Moneycontrol",
    shortCode: "MC",
    category: "business",
    categoryLabelEn: "Business News",
    categoryLabelMr: "बिझनेस बातम्या",
    websiteUrl: "https://www.moneycontrol.com/",
    youtubeUrl: "https://www.youtube.com/@moneycontrol",
    accentClass: "bg-teal-500/15 text-teal-400 border-teal-500/30",
  },
];

const YOUTUBE_CATEGORIES = [
  {
    id: "home",
    labelEn: "YouTube Home",
    labelMr: "यूट्यूब मुख्य पृष्ठ",
    descEn: "Open official YouTube app or website",
    descMr: "अधिकृत यूट्यूब ॲप किंवा वेबसाईट उघडा",
    url: "https://www.youtube.com/",
  },
  {
    id: "food",
    labelEn: "Food & Street Cooking",
    labelMr: "फूड आणि रेसिपी व्हिडिओ",
    descEn: "Popular culinary & street food vlogs",
    descMr: "लोकप्रिय खाद्यपदार्थ आणि कुकिंग व्हिडिओ",
    url: "https://www.youtube.com/results?search_query=indian+street+food",
  },
  {
    id: "comedy",
    labelEn: "Comedy & Stand-up",
    labelMr: "कॉमेडी आणि मनोरंजन",
    descEn: "Lighthearted Marathi & Hindi comedy",
    descMr: "मराठी आणि हिंदी कॉमेडी शो",
    url: "https://www.youtube.com/results?search_query=marathi+comedy+videos",
  },
  {
    id: "music",
    labelEn: "Music Videos",
    labelMr: "संगीत व्हिडिओ",
    descEn: "Trending music & live sessions",
    descMr: "नवीन गाण्यांचे व्हिडिओ पहा",
    url: "https://www.youtube.com/feed/trending?bp=4gINGgt5dG1hX2NoYXJ0cw%3D%3D",
  },
];

const INSTAGRAM_LINKS = [
  {
    id: "feed",
    labelEn: "Open Instagram",
    labelMr: "इंस्टाग्राम उघडा",
    descEn: "Open Instagram app or official website",
    descMr: "तुमचा इंस्टाग्राम ॲप किंवा वेबसाईट उघडा",
    url: "https://www.instagram.com/",
  },
  {
    id: "reels",
    labelEn: "Watch Reels",
    labelMr: "रील्स पहा",
    descEn: "Explore trending short reels",
    descMr: "ट्रेंडिंग शॉर्ट रील्स पहा",
    url: "https://www.instagram.com/reels/",
  },
  {
    id: "explore",
    labelEn: "Explore Feed",
    labelMr: "एक्सप्लोर फीड",
    descEn: "Discover popular posts & creators",
    descMr: "लोकप्रिय पोस्ट आणि क्रिएटर्स पहा",
    url: "https://www.instagram.com/explore/",
  },
];

export function EntertainmentZone({ lang }: { lang: Language }) {
  const [activeSection, setActiveSection] =
    useState<EntertainmentSection>(null);
  const [renderedSection, setRenderedSection] =
    useState<EntertainmentSection>(null);
  const [newsCategory, setNewsCategory] = useState<NewsCategory>("all");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as {
        __restivoEntertainment?: EntertainmentSection;
      } | null;
      const nextSection = state?.__restivoEntertainment ?? null;
      if (nextSection) {
        setRenderedSection(nextSection);
      }
      setActiveSection(nextSection);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const openSection = useCallback(
    (section: Exclude<EntertainmentSection, null>) => {
      setRenderedSection(section);
      setActiveSection(section);
      if (typeof window !== "undefined") {
        const currentState = window.history.state as {
          __restivoEntertainment?: EntertainmentSection;
        } | null;
        if (currentState?.__restivoEntertainment !== section) {
          window.history.pushState(
            {
              ...(window.history.state ?? {}),
              __restivoEntertainment: section,
            },
            "",
            window.location.href,
          );
        }
      }
    },
    [],
  );

  const closeSection = useCallback(() => {
    if (typeof window !== "undefined") {
      const currentState = window.history.state as {
        __restivoEntertainment?: EntertainmentSection;
      } | null;
      if (currentState?.__restivoEntertainment) {
        // Pop the modal history entry so Android back/swipe stays on the Service tab
        window.history.back();
        return;
      }
    }
    setActiveSection(null);
  }, []);

  const filteredNews =
    newsCategory === "all"
      ? NEWS_CHANNELS
      : NEWS_CHANNELS.filter((ch) => ch.category === newsCategory);

  const cards = [
    {
      id: "music" as const,
      title: lang === "mr" ? "संगीत" : "Music",
      subtitle: "Spotify",
      icon: Music2,
      cardClass:
        "border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/60",
      iconWrapClass: "bg-emerald-500/15 text-emerald-500",
    },
    {
      id: "instagram" as const,
      title: lang === "mr" ? "इंस्टाग्राम" : "Instagram",
      subtitle: lang === "mr" ? "सोशल मीडिया" : "Social Media",
      icon: Camera,
      cardClass:
        "border-pink-500/30 bg-gradient-to-br from-pink-500/10 via-rose-500/5 to-amber-500/10 hover:border-pink-500/60",
      iconWrapClass:
        "bg-gradient-to-br from-pink-500 to-amber-500 text-white",
    },
    {
      id: "news" as const,
      title: lang === "mr" ? "बातम्या" : "News",
      subtitle: lang === "mr" ? "थेट चॅनेल्स" : "Live Channels",
      icon: Newspaper,
      cardClass: "border-blue-500/30 bg-blue-500/5 hover:border-blue-500/60",
      iconWrapClass: "bg-blue-500/15 text-blue-500",
    },
    {
      id: "videos" as const,
      title: lang === "mr" ? "व्हिडिओ" : "Videos",
      subtitle: "YouTube",
      icon: Film,
      cardClass: "border-rose-500/30 bg-rose-500/5 hover:border-rose-500/60",
      iconWrapClass: "bg-rose-600/15 text-rose-500",
    },
  ];

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-1.5 text-base font-bold tracking-tight">
            <Sparkles className="h-4 w-4 text-amber-500" />
            {lang === "mr" ? "मनोरंजन झोन" : "Entertainment Zone"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {lang === "mr"
              ? "जेवणाची वाट पाहत असताना संगीत, रील्स, बातम्या आणि व्हिडिओचा आनंद घ्या."
              : "Enjoy music, Instagram, live news and YouTube videos while you wait."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => openSection(card.id)}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-150 active:scale-95 bg-card shadow-sm ${card.cardClass}`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconWrapClass}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {card.title}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {card.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Entertainment Modal */}
      <Dialog
        open={activeSection !== null}
        onOpenChange={(open) => {
          if (!open) closeSection();
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto duration-200 sm:max-w-md">
          {renderedSection === "music" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-emerald-500">
                  <Music2 className="h-5 w-5" />
                  {lang === "mr" ? "स्पॉटिफाय संगीत" : "Spotify Music"}
                </DialogTitle>
                <DialogDescription>
                  {lang === "mr"
                    ? "अधिकृत स्पॉटिफाय ॲप किंवा वेबसाईटवर प्लेलिस्ट उघडा."
                    : "Opens in your installed Spotify app or official Spotify web player."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2.5 pt-1">
                {SPOTIFY_COLLECTIONS.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 transition hover:border-emerald-500/60 hover:bg-emerald-500/10"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {lang === "mr" ? item.titleMr : item.titleEn}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lang === "mr" ? item.subtitleMr : item.subtitleEn}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-emerald-500" />
                  </a>
                ))}
              </div>
            </>
          )}

          {renderedSection === "instagram" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-pink-500">
                  <Camera className="h-5 w-5" />
                  {lang === "mr" ? "इंस्टाग्राम" : "Instagram"}
                </DialogTitle>
                <DialogDescription>
                  {lang === "mr"
                    ? "अधिकृत इंस्टाग्राम ॲप किंवा वेबसाईट उघडा."
                    : "Open Instagram safely in your installed app or official website."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2.5 pt-1">
                {INSTAGRAM_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-pink-500/25 bg-gradient-to-r from-pink-500/5 to-amber-500/5 p-3 transition hover:border-pink-500/60"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {lang === "mr" ? item.labelMr : item.labelEn}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lang === "mr" ? item.descMr : item.descEn}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-pink-500" />
                  </a>
                ))}
              </div>
            </>
          )}

          {renderedSection === "news" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-blue-500">
                  <Newspaper className="h-5 w-5" />
                  {lang === "mr" ? "बातम्यांचे चॅनेल्स" : "Live News Channels"}
                </DialogTitle>
                <DialogDescription>
                  {lang === "mr"
                    ? "तुमच्या पसंतीची भाषा निवडा आणि अधिकृत बातम्या पहा."
                    : "Choose a category and open the official channel website or YouTube."}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "all", en: "All", mr: "सर्व" },
                    { id: "marathi", en: "Marathi News", mr: "मराठी" },
                    { id: "english", en: "English News", mr: "इंग्रजी" },
                    { id: "hindi", en: "Hindi News", mr: "हिंदी" },
                    { id: "business", en: "Business", mr: "बिझनेस" },
                  ] as const
                ).map((tab) => (
                  <Button
                    key={tab.id}
                    type="button"
                    size="xs"
                    variant={newsCategory === tab.id ? "default" : "outline"}
                    onClick={() => setNewsCategory(tab.id)}
                    className={
                      newsCategory === tab.id
                        ? "bg-blue-600 hover:bg-blue-700 text-white"
                        : ""
                    }
                  >
                    {lang === "mr" ? tab.mr : tab.en}
                  </Button>
                ))}
              </div>

              <div className="space-y-2 pt-1">
                {filteredNews.map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[11px] font-bold ${ch.accentClass}`}
                      >
                        {ch.shortCode}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {ch.name}
                        </p>
                        <Badge variant="secondary" className="text-[10px]">
                          {lang === "mr"
                            ? ch.categoryLabelMr
                            : ch.categoryLabelEn}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <a
                        href={ch.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-500 hover:bg-blue-500/20"
                      >
                        <Tv className="h-3 w-3" />
                        {lang === "mr" ? "वेब" : "Site"}
                      </a>
                      <a
                        href={ch.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/20"
                      >
                        <Play className="h-3 w-3" />
                        YT
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {renderedSection === "videos" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-rose-500">
                  <Film className="h-5 w-5" />
                  {lang === "mr" ? "यूट्यूब व्हिडिओ" : "YouTube Videos"}
                </DialogTitle>
                <DialogDescription>
                  {lang === "mr"
                    ? "यूट्यूबवर लोकप्रिय व्हिडिओ आणि मनोरंजन पहा."
                    : "Watch popular videos safely on the official YouTube app or site."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2.5 pt-1">
                {YOUTUBE_CATEGORIES.map((vid) => (
                  <a
                    key={vid.id}
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 transition hover:border-rose-500/60 hover:bg-rose-500/10"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {lang === "mr" ? vid.labelMr : vid.labelEn}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lang === "mr" ? vid.descMr : vid.descEn}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-rose-500" />
                  </a>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
