import { useEffect, useState, type ChangeEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Check, CircleCheck, Download, FileImage, Gem, Info, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { useActiveDemoUser } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import braceletAsset from "@/assets/bracelet.jpg.asset.json";
import earringsAsset from "@/assets/earrings.jpg.asset.json";
import necklaceAsset from "@/assets/necklace.jpg.asset.json";
import ringsAsset from "@/assets/rings.jpg.asset.json";
import {
  appendEntry,
  canApproveOrDownload,
  createDownloadLogEntry,
  createOwnershipRecord,
  getSimilarityLevel,
  loadDesigns,
  loadDownloadLog,
  loadOwnershipRecords,
  makeMockDesigns,
  MOCK_GENERATION_DELAY_MS,
  saveDesigns,
  saveDownloadLog,
  saveOwnershipRecords,
  type DesignCandidate,
  type DesignImageSource,
} from "@/lib/jewelai";

export const Route = createFileRoute("/_studio/design")({
  head: () => ({
    meta: [
      { title: "Create a design | JewelAI" },
      { name: "description", content: "Create and review jewellery design concepts in your private JewelAI studio." },
      { property: "og:title", content: "Create a design | JewelAI" },
      { property: "og:description", content: "Create and review jewellery design concepts in your private JewelAI studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DesignPage,
});

const imageSources: DesignImageSource[] = [
  { label: "Handcrafted necklace", url: necklaceAsset.url },
  { label: "Gold ring", url: ringsAsset.url },
  { label: "Sculptural earrings", url: earringsAsset.url },
  { label: "Gemstone bracelet", url: braceletAsset.url },
];

function DesignPage() {
  const user = useActiveDemoUser();
  const [prompt, setPrompt] = useState("");
  const [designs, setDesigns] = useState<DesignCandidate[]>([]);
  const [busy, setBusy] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [referenceUrl, setReferenceUrl] = useState("");
  const [fieldError, setFieldError] = useState("");

  useEffect(() => {
    setDesigns(loadDesigns(user.id));
  }, [user.id]);

  useEffect(() => {
    if (!referenceUrl) return;
    return () => URL.revokeObjectURL(referenceUrl);
  }, [referenceUrl]);

  const persistDesigns = (nextDesigns: DesignCandidate[]) => {
    setDesigns(nextDesigns);
    saveDesigns(user.id, nextDesigns);
  };

  const handleReferenceUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file");
      return;
    }
    setReferenceFile(file);
    setReferenceUrl(URL.createObjectURL(file));
  };

  const handleGenerate = async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      setFieldError("Describe a design to begin.");
      return;
    }

    setFieldError("");
    setBusy(true);
    await new Promise<void>((resolve) => window.setTimeout(resolve, MOCK_GENERATION_DELAY_MS));
    const generated = makeMockDesigns(trimmedPrompt, imageSources);
    const nextDesigns = appendEntry(designs, ...generated);
    persistDesigns(nextDesigns);
    setBusy(false);
    toast.success("Four design concepts are ready");
  };

  const updateCandidate = (designId: string, status: DesignCandidate["status"]) => {
    const candidate = designs.find((design) => design.id === designId);
    if (!candidate) return;
    const nextDesigns = designs.map((design) =>
      design.id === designId ? { ...design, status } : design,
    );
    persistDesigns(nextDesigns);
  };

  const handleApprove = (designId: string) => {
    const candidate = designs.find((design) => design.id === designId);
    if (!candidate || !canApproveOrDownload(candidate) || candidate.status !== "Draft") return;

    const records = loadOwnershipRecords(user.id);
    if (!records.some((record) => record.designId === candidate.id)) {
      const record = createOwnershipRecord(
        { ...candidate, status: "Approved" },
        user.name,
        records,
        "Approved",
      );
      saveOwnershipRecords(user.id, appendEntry(records, record));
    }
    updateCandidate(candidate.id, "Approved");
    toast.success("Design approved and recorded");
  };

  const handleReview = (designId: string) => {
    const candidate = designs.find((design) => design.id === designId);
    if (!candidate || candidate.status !== "Draft") return;
    updateCandidate(candidate.id, "Under review");
    toast.success("Design sent for review");
  };

  const handleRegenerate = async (designId: string) => {
    const candidate = designs.find((design) => design.id === designId);
    if (!candidate || candidate.status !== "Draft") return;

    setRegeneratingId(designId);
    await new Promise<void>((resolve) => window.setTimeout(resolve, MOCK_GENERATION_DELAY_MS));
    const replacements = makeMockDesigns(candidate.prompt, imageSources);
    const replacement = replacements[0];
    if (!replacement) {
      setRegeneratingId(null);
      return;
    }
    const updated = designs.map((design) =>
      design.id === designId ? { ...replacement, id: designId } : design,
    );
    persistDesigns(updated);
    setRegeneratingId(null);
    toast.success("A fresh concept is ready");
  };

  const handleDownload = (designId: string) => {
    const candidate = designs.find((design) => design.id === designId);
    if (!candidate || !canApproveOrDownload(candidate)) return;

    let records = loadOwnershipRecords(user.id);
    let record = records.find((entry) => entry.designId === candidate.id);
    if (!record) {
      record = createOwnershipRecord(candidate, user.name, records, "Downloaded");
      records = appendEntry(records, record);
      saveOwnershipRecords(user.id, records);
    }

    const downloadLog = loadDownloadLog(user.id);
    const nextDownload = createDownloadLogEntry(record.recordId, downloadLog);
    saveDownloadLog(user.id, appendEntry(downloadLog, nextDownload));
    if (candidate.status === "Draft") updateCandidate(candidate.id, "Approved");

    const anchor = document.createElement("a");
    anchor.href = candidate.imageUrl;
    anchor.download = `${candidate.imageLabel.toLowerCase().replaceAll(" ", "-")}.jpg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    toast.success("Record created");
  };

  const drafts = designs.filter((design) => design.status === "Draft");

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DESIGN STUDIO / 01</p>
          <h1 className="page-title">Create a design</h1>
          <p className="page-description">Shape a new idea in words, then review each concept before it enters your collection.</p>
        </div>
      </div>

      <section className="creation-panel" aria-labelledby="prompt-label">
        <label id="prompt-label" className="field-label" htmlFor="design-prompt">Your design prompt</label>
        <Textarea
          id="design-prompt"
          className="prompt-input"
          placeholder="A sculptural pear-cut ring in warm 18k gold, with a bezel-set deep green tourmaline..."
          value={prompt}
          onChange={(event) => {
            setPrompt(event.currentTarget.value);
            if (fieldError) setFieldError("");
          }}
          maxLength={600}
        />
        {fieldError ? <p className="login-error" role="alert">{fieldError}</p> : null}
        <div className="creation-controls">
          <div className="reference-control">
            <Input
              id="reference-image"
              className="upload-input"
              type="file"
              accept="image/*"
              aria-label="Upload optional reference image"
              onChange={handleReferenceUpload}
            />
            {referenceFile && referenceUrl ? (
              <div className="reference-preview">
                <img src={referenceUrl} alt="Uploaded reference preview" />
                <span className="reference-name">{referenceFile.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="Remove reference image"
                  aria-label="Remove reference image"
                  onClick={() => {
                    setReferenceFile(null);
                    setReferenceUrl("");
                  }}
                >
                  ×
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById("reference-image")?.click()}
              >
                <FileImage aria-hidden="true" /> Add reference image
              </Button>
            )}
          </div>
          <Button className="generate-button" type="button" disabled={busy} onClick={() => void handleGenerate()}>
            {busy ? <><span className="loading-spinner" aria-hidden="true" /> Creating concepts…</> : <><ShieldCheck aria-hidden="true" /> Generate</>}
          </Button>
        </div>
      </section>

      <div className="studio-section-label">
        <h2 className="section-title">Design candidates</h2>
        <span className="section-count">{drafts.length} pending</span>
      </div>

      {busy ? (
        <div className="empty-state" aria-live="polite">
          <span className="loading-spinner" aria-hidden="true" />
          <h2>Preparing four concepts</h2>
          <p>Your prompt is being turned into jewellery study images.</p>
        </div>
      ) : drafts.length > 0 ? (
        <div className="candidate-grid">
          {drafts.map((design, index) => {
            const level = getSimilarityLevel(design.similarity);
            const eligible = canApproveOrDownload(design);
            const similarityClass = `similarity-${level.toLowerCase()}`;
            return (
              <article className="candidate-card" key={design.id}>
                <div className="candidate-image-wrap">
                  <img src={design.imageUrl} alt={design.imageLabel} />
                  <span className="candidate-index">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="candidate-content">
                  <p className="candidate-image-name">{design.imageLabel}</p>
                  <p className="candidate-prompt">{design.prompt}</p>
                  <div className="candidate-checks">
                    <div>
                      <span className="check-label">Similarity score</span>
                      <span className={`check-value ${similarityClass}`}>
                        <span className="similarity-dot" aria-hidden="true" />
                        {design.similarity}% · {level}
                      </span>
                    </div>
                    <div>
                      <span className="check-label">Quality check</span>
                      <span className={`check-value ${design.quality === "Pass" ? "quality-pass" : "quality-fail"}`}>
                        {design.quality === "Pass" ? <Check size={14} aria-hidden="true" /> : <AlertTriangle size={14} aria-hidden="true" />}
                        {design.quality}
                      </span>
                    </div>
                  </div>
                  {level === "High" ? (
                    <div className="candidate-warning" role="alert">
                      <AlertTriangle size={15} aria-hidden="true" />
                      <span>Possible similarity. Regenerate or send for review.</span>
                    </div>
                  ) : null}
                  <div className="candidate-actions">
                    <Button
                      className="primary-action"
                      type="button"
                      disabled={!eligible}
                      onClick={() => handleApprove(design.id)}
                    >
                      <CircleCheck aria-hidden="true" /> Approve
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={regeneratingId === design.id}
                      onClick={() => void handleRegenerate(design.id)}
                    >
                      {regeneratingId === design.id ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
                      Regenerate
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!eligible}
                      onClick={() => handleDownload(design.id)}
                    >
                      <Download aria-hidden="true" /> Download
                    </Button>
                    <Button
                      className="primary-action"
                      type="button"
                      variant="secondary"
                      onClick={() => handleReview(design.id)}
                    >
                      <Info aria-hidden="true" /> Send for review
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Gem size={24} strokeWidth={1.4} aria-hidden="true" />
          <h2>Your next idea starts here</h2>
          <p>Describe a piece of jewellery above to see four concepts with their review checks.</p>
        </div>
      )}

      <p className="workspace-note">
        <Info size={15} aria-hidden="true" />
        <span>Similarity score is a warning, not proof of originality.</span>
      </p>
    </>
  );
}