
import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useSeo } from "../hooks/useSeo";
import { useSiteContent } from "../hooks/useSiteContent";
import { Alt, PageHeader, display, pad, sans, serif } from "../ui";
import { CTA } from "./Home";

export default function Journal() {
  useSeo({
    title: "Journal",
    description:
      "Company updates, commerce insights, and growth playbooks from the Auctus team.",
    path: "/journal",
  });
  const { posts } = useSiteContent();
  const [f, setF] = useState("All");

  const cats = [
    "All",
    ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean))),
  ];

  const list = posts.filter((p) => f === "All" || p.category === f);

  return (
    <>
      <PageHeader
        eyebrow="Journal"
        intro="Company updates, insights and playbooks from the Auctus team."
      >
        Notes From
        <br />
        <Alt className="text-[#FF4C00]">The Inside</Alt>
      </PageHeader>

      <section className={`${pad} pb-28 lg:pb-44`}>
        <div className="mx-auto max-w-[1800px]">
          <div className="mb-12 flex flex-wrap items-center gap-2">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setF(c)}
                aria-pressed={f === c}
                className={`h-12 rounded-full px-5 text-sm font-bold transition-colors ${sans} ${
                  f === c
                    ? "bg-[#000509] text-[#F7F7F7]"
                    : "border-2 border-[#000509] hover:bg-[#FF4C00]"
                }`}
              >
                {c}
              </button>
            ))}

            <span className="ml-auto flex items-center gap-3">
              <span className={`${serif} text-xl`}>
                {list.length} of {posts.length} posts
              </span>
            </span>
          </div>

          {posts.length === 0 ? (
            <p className={`${serif} py-16 text-center text-2xl`}>
              No published articles yet.
            </p>
          ) : (
            <motion.div
              layout
              className="grid items-stretch gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {list.map((p) => (
                  <motion.div
                    layout
                    key={p.slug}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.45 }}
                    className="h-full"
                  >
                    <Link
                      to={`/journal/${p.slug}`}
                      className="group flex h-full flex-col"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#FF4C00]">
                        <img
                          src={p.photo}
                          alt={p.title}
                          className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                          loading="lazy"
                        />
                        <span className="absolute bottom-4 left-4 rounded-full bg-[#F7F7F7] px-3 py-1.5 text-sm font-bold text-[#000509]">
                          {p.category}
                        </span>
                        <span className="absolute bottom-4 right-4 grid size-12 -rotate-45 place-items-center rounded-2xl bg-[#F7F7F7] opacity-0 transition-all duration-300 group-hover:rotate-0 group-hover:opacity-100">
                          <ArrowUpRight />
                        </span>
                      </div>

                      <div className="mt-5 flex flex-1 flex-col">
                        <p className={`${serif} text-xl`}>
                          {p.date} · {p.read} read
                        </p>
                        <h2
                          className={`${display} mt-2 line-clamp-3 text-[clamp(1.75rem,2.2vw,2.5rem)] !leading-[1.05]`}
                        >
                          {p.title}
                        </h2>
                        <p className="mt-3 line-clamp-2 text-lg font-medium leading-snug">
                          {p.excerpt}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      <CTA />
    </>
  );
}
