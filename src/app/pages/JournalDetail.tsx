
import { Link, useParams } from "react-router";
import { useSeo } from "../hooks/useSeo";
import { useSiteContent } from "../hooks/useSiteContent";
import { Btn, display, pad, serif } from "../ui";
import { CTA } from "./Home";

export default function JournalDetail() {
  const { slug } = useParams();
  const { posts, loading } = useSiteContent();

  const i = posts.findIndex((post) => post.slug === slug);
  const p = posts[i];

  useSeo({
    title: p?.title ?? "Journal",
    description: p?.excerpt,
    path: slug ? `/journal/${slug}` : "/journal",
    type: "article",
    image: p?.photo,
  });

  if (!p && loading) {
    return (
      <section className={`${pad} py-48`}>
        <p className={`${serif} text-2xl`}>Loading article...</p>
      </section>
    );
  }

  if (!p) {
    return (
      <section className={`${pad} py-48`}>
        <h1 className={`${display} text-6xl`}>Post not found</h1>
        <div className="mt-8">
          <Btn to="/journal">Back to journal</Btn>
        </div>
      </section>
    );
  }

  const prev = posts.length > 1
    ? posts[(i - 1 + posts.length) % posts.length]
    : null;

  const next = posts.length > 1
    ? posts[(i + 1) % posts.length]
    : null;

  return (
    <>
      <header className={`${pad} pb-12 pt-36 lg:pt-48`}>
        <div className="mx-auto max-w-[1100px]">
          <Link
            to="/journal"
            className="text-sm font-bold underline underline-offset-4"
          >
            &larr; Journal
          </Link>

          <p className={`${serif} mt-8 text-2xl`}>
            {p.category} · {p.date} · {p.read} read
          </p>

          <h1 className={`${display} mt-3 text-[clamp(2.75rem,7vw,7rem)]`}>
            {p.title}
          </h1>

          <p className="mt-8 text-xl font-medium leading-snug lg:text-2xl">
            {p.excerpt}
          </p>
        </div>
      </header>

      <section className="px-3 pb-12 sm:px-5 lg:px-[2.3vw] lg:pb-16">
        <div className="mx-auto max-w-[1800px]">
          <img
            src={p.photo}
            alt={p.title}
            className="aspect-[4/3] w-full rounded-3xl object-cover object-center sm:aspect-[16/8]"
          />
        </div>
      </section>

      <article className={`${pad} pb-24`}>
        <div className="journal-content mx-auto max-w-[760px]">
          {p.html ? (
            <div dangerouslySetInnerHTML={{ __html: p.html }} />
          ) : (
            p.body.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))
          )}
        </div>
      </article>

      {prev && next && (
        <section className={`${pad} pb-28`}>
          <div className="mx-auto grid max-w-[1800px] gap-4 sm:grid-cols-2">
            {[
              { p: prev, label: "Previous post", arrow: "←", dir: "" },
              { p: next, label: "Next post", arrow: "→", dir: "text-right" },
            ].map(({ p: item, label, arrow, dir }) => (
              <Link
                key={label}
                to={`/journal/${item.slug}`}
                className={`group flex items-center justify-between gap-4 rounded-2xl bg-[#000509] px-6 py-5 text-[#F7F7F7] transition-colors hover:bg-[#FF4C00] hover:text-[#000509] ${
                  label === "Next post" ? "flex-row-reverse" : ""
                }`}
              >
                <span className={dir}>
                  <span className={`${serif} block text-base`}>
                    {label}
                  </span>
                  <span
                    className={`${display} line-clamp-2 block text-[clamp(1.25rem,2vw,2rem)] !leading-[1.05]`}
                  >
                    {item.title}
                  </span>
                </span>
                <span className="text-2xl">{arrow}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CTA />
    </>
  );
}