import { createFileRoute } from "@tanstack/react-router";
import LibraryDashboard from "@/components/library-dashboard";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "RTC Smart Library Assistant" },
      {
        name: "description",
        content:
          "Explore library seat availability, discover AI and ML textbooks, and review the smart library demo workflows.",
      },
      { property: "og:title", content: "RTC Smart Library Assistant" },
      {
        property: "og:description",
        content: "A campus library dashboard for Rathinam Technical Campus.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Index() {
  return <LibraryDashboard />;
}
