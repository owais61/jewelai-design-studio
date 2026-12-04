import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock3, Gem, ShieldCheck } from "lucide-react";

import { useActiveDemoUser } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { loadDesigns, type DesignCandidate } from "@/lib/jewelai";

export const Route = createFileRoute("/_studio/gallery")({
  head: () => ({
    meta: [
      { title: "My designs | JewelAI" },
      { name: "description", content: "Browse your private jewellery designs and review statuses." },
      { property: "og:title", content: "My designs | JewelAI" },
      { property: "og:description", content: "Browse your private jewellery designs and review statuses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const user = useActiveDemoUser();
  const [designs, setDesigns] = useState<DesignCandidate[]>([]);

  useEffect(() => {
    setDesigns(loadDesigns(user.id).filter((design) => design.status !== "Draft"));
  }, [user.id]);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR COLLECTION / 02</p>
          <h1 className="page-title">My designs</h1>
          <p className="page-description">A private view of the pieces you have approved or sent for review.</p>
        </div>
        <Button asChild>
          <Link to="/design">Create design <ArrowRight aria-hidden="true" /></Link>
        </Button>
      </div>

      {designs.length === 0 ? (
        <div className="empty-state">
          <Gem size={25} strokeWidth={1.4} aria-hidden="true" />
          <h2>Your collection is waiting</h2>
          <p>Approved designs and pieces under review will appear here.</p>
          <Button asChild variant="outline">
            <Link to="/design">Start a design <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      ) : (
        <div className="gallery-grid">
          {designs
            .slice()
            .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
            .map((design) => (
              <article className="gallery-card" key={design.id}>
                <div className="gallery-image-wrap">
                  <img src={design.imageUrl} alt={design.imageLabel} />
                </div>
                <div className="gallery-content">
                  <div className="gallery-card-heading">
                    <h2>{design.imageLabel}</h2>
                    <span className={`gallery-status ${design.status === "Under review" ? "review-status" : ""}`}>
                      {design.status === "Under review" ? <Clock3 size={12} aria-hidden="true" /> : <ShieldCheck size={12} aria-hidden="true" />}
                      {design.status}
                    </span>
                  </div>
                  <p className="gallery-prompt">{design.prompt}</p>
                  <span className="gallery-date">{new Date(design.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</span>
                </div>
              </article>
            ))}
        </div>
      )}
    </>
  );
}