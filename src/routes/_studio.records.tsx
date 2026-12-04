import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText, ShieldCheck } from "lucide-react";

import { useActiveDemoUser } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  loadDownloadLog,
  loadOwnershipRecords,
  type DownloadLogEntry,
  type OwnershipRecord,
} from "@/lib/jewelai";

export const Route = createFileRoute("/_studio/records")({
  head: () => ({
    meta: [
      { title: "Design record | JewelAI" },
      { name: "description", content: "Review your append-only jewellery ownership records and download history." },
      { property: "og:title", content: "Design record | JewelAI" },
      { property: "og:description", content: "Review your append-only jewellery ownership records and download history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RecordsPage,
});

function RecordsPage() {
  const user = useActiveDemoUser();
  const [records, setRecords] = useState<OwnershipRecord[]>([]);
  const [downloadLog, setDownloadLog] = useState<DownloadLogEntry[]>([]);

  useEffect(() => {
    setRecords(loadOwnershipRecords(user.id));
    setDownloadLog(loadDownloadLog(user.id));
  }, [user.id]);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">OWNERSHIP LEDGER / 03</p>
          <h1 className="page-title">Design record</h1>
          <p className="page-description">An append-only history of approved designs and their downloads.</p>
        </div>
      </div>

      <div className="records-toolbar">
        <p>{records.length} {records.length === 1 ? "record" : "records"} in {user.name}’s ledger</p>
        <Button className="no-print" type="button" variant="outline" disabled={records.length === 0} onClick={() => window.print()}>
          <FileText aria-hidden="true" /> Download ownership report
        </Button>
      </div>

      {records.length === 0 ? (
        <div className="empty-state">
          <FileText size={24} aria-hidden="true" />
          <h2>No records yet</h2>
          <p>Approved or downloaded designs will be recorded here with their own image fingerprint.</p>
        </div>
      ) : (
        <div className="records-table-wrap">
          <table className="records-table">
            <thead>
              <tr>
                <th scope="col">Record ID</th>
                <th scope="col">Design</th>
                <th scope="col">User</th>
                <th scope="col">Prompt</th>
                <th scope="col">Image fingerprint</th>
                <th scope="col">Similarity</th>
                <th scope="col">Quality</th>
                <th scope="col">Status</th>
                <th scope="col">Timestamp</th>
                <th scope="col">Downloads</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => {
                const downloads = downloadLog.filter((entry) => entry.recordId === record.recordId).length;
                return (
                  <tr key={record.recordId}>
                    <td>{record.recordId}</td>
                    <td>
                      <div className="record-design-cell">
                        <img src={record.imageUrl} alt="" />
                        <span>{record.designName}</span>
                      </div>
                    </td>
                    <td>{record.user}</td>
                    <td>{record.prompt}</td>
                    <td><span className="record-fingerprint">{record.imageFingerprint}</span></td>
                    <td>{record.similarity}%</td>
                    <td>{record.quality}</td>
                    <td>
                      <span className={`record-status ${record.status === "Downloaded" ? "downloaded" : ""}`}>
                        {record.status === "Approved" ? <ShieldCheck size={13} aria-hidden="true" /> : <Download size={13} aria-hidden="true" />}
                        {record.status}
                      </span>
                    </td>
                    <td>{new Date(record.timestamp).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</td>
                    <td>{downloads}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}