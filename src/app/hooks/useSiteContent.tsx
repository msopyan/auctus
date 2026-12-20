
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  cases as localCases,
  posts as localPosts,
  postBodies,
  type EngineKey,
} from "../data";

import {
  fetchSiteContent,
  type CmsCase,
} from "../services/cms";

export interface PortfolioCase {
  slug: string;
  brand: string;
  sector: string;
  year: string;
  engines: EngineKey[];
  headline: string;
  metrics: { v: string; l: string }[];
  more: { v: string; l: string }[];
  story: string[];
  photo: string;
  pos: string;
  focus: string;
  onHome: boolean;
}

export interface JournalPost {
  slug: string;
  title: string;
  category: string;
  date: string;
  read: string;
  excerpt: string;
  photo: string;
  html?: string;
  body: string[];
  author?: string;
  related: string[];
}

interface SiteContentContextValue {
  cases: PortfolioCase[];
  posts: JournalPost[];
  loading: boolean;
  error: string | null;
  source: "local" | "cms";
  caseSource: "local" | "cms";
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

const isEngineKey = (value: string): value is EngineKey =>
  ["media", "social", "store", "c2c"].includes(value);

function getLocalCases(): PortfolioCase[] {
  return localCases.map((item) => ({
    ...item,
    focus: "50% 50%",
    onHome: true,
  }));
}

function mapCmsCase(item: CmsCase): PortfolioCase {
  return {
    ...item,
    engines: item.engines.filter(isEngineKey),
    pos: "object-center",
  };
}

function getLocalPosts(): JournalPost[] {
  return localPosts.map((post) => ({
    ...post,
    body: postBodies[post.slug] ?? [],
    related: [],
  }));
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [cases, setCases] = useState<PortfolioCase[]>(getLocalCases);
  const [posts, setPosts] = useState<JournalPost[]>(getLocalPosts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"local" | "cms">("local");
  const [caseSource, setCaseSource] = useState<"local" | "cms">("local");

  useEffect(() => {
    let active = true;

    async function loadContent() {
      try {
        const data = await fetchSiteContent();

        if (!active) return;

        const cmsPosts: JournalPost[] = data.posts.map((post) => ({
          ...post,
          body: [],
        }));

        setPosts(cmsPosts);
        setSource("cms");

        if (data.cases.length > 0) {
          setCases(data.cases.map(mapCmsCase));
          setCaseSource("cms");
        } else {
          setCases(getLocalCases());
          setCaseSource("local");
        }

        setError(null);
      } catch (err) {
        if (!active) return;

        setCases(getLocalCases());
        setPosts(getLocalPosts());
        setSource("local");
        setCaseSource("local");

        setError(
          err instanceof Error ? err.message : "Unable to load CMS content"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadContent();

    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteContentContext.Provider
      value={{ cases, posts, loading, error, source, caseSource }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const context = useContext(SiteContentContext);

  if (!context) {
    throw new Error(
      "useSiteContent must be used inside SiteContentProvider"
    );
  }

  return context;
}
