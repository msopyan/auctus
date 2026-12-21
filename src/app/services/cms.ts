
export interface CmsCase {
  slug: string;
  brand: string;
  sector: string;
  year: string;
  engines: string[];
  headline: string;
  metrics: { v: string; l: string }[];
  more: { v: string; l: string }[];
  story: string[];
  photo: string;
  focus: string;
  onHome: boolean;
}

export interface CmsPost {
  slug: string;
  title: string;
  category: string;
  date: string;
  publishedAt: string;
  read: string;
  excerpt: string;
  author: string;
  photo: string;
  html: string;
  related: string[];
}

export interface CmsSiteContent {
  cases: CmsCase[];
  posts: CmsPost[];
}

export interface ContactPayload {
  name: string;
  brand: string;
  email: string;
  message: string;
  consent: true;
}

const CMS_URL = (
  import.meta.env.VITE_CMS_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export async function fetchSiteContent(): Promise<CmsSiteContent> {
  const response = await fetch(`${CMS_URL}/api/site-content`, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`CMS API error: ${response.status}`);
  }

  const data: unknown = await response.json();

  if (
    !data ||
    typeof data !== "object" ||
    !Array.isArray((data as CmsSiteContent).cases) ||
    !Array.isArray((data as CmsSiteContent).posts)
  ) {
    throw new Error("Invalid CMS API response");
  }

  return data as CmsSiteContent;
}

export async function submitContact(
  payload: ContactPayload,
): Promise<void> {
  const response = await fetch(`${CMS_URL}/api/contact`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data: unknown = await response.json().catch(() => null);

  if (response.status !== 201) {
    const result = data as {
      message?: string;
      errors?: Record<string, string | string[]>;
    } | null;

    const firstError = result?.errors
      ? Object.values(result.errors)[0]
      : undefined;

    const errorMessage = Array.isArray(firstError)
      ? firstError[0]
      : firstError;

    throw new Error(
      errorMessage ||
        result?.message ||
        `Unable to send your message (HTTP ${response.status}).`,
    );
  }
}
