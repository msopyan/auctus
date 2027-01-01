import { useSeo } from "../hooks/useSeo";
import { Alt, Btn, PageHeader } from "../ui";

export default function NotFound() {
  useSeo({
    title: "Page Not Found",
    description: "The page you are looking for could not be found.",
    path: "/",
    noindex: true,
  });

  return (
    <PageHeader
      eyebrow="404"
      intro="The page you are looking for does not exist or has moved."
    >
      Page Not <Alt className="text-[#FF4C00]">Found</Alt>
      <div className="mt-10">
        <Btn to="/" tone="midnight">Back to home</Btn>
      </div>
    </PageHeader>
  );
}
