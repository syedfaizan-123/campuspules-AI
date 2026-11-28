import Image from "next/image";
import { ImageIcon } from "lucide-react";

type GalleryImage = { id: string; kind: "REPORT" | "COMPLETION"; mimeType: string };

function Gallery({ issueId, title, images }: { issueId: string; title: string; images: GalleryImage[] }) {
  if (images.length === 0) return null;
  return (
    <div>
      <div className="flex items-center gap-2 pb-2">
        <ImageIcon className="h-3.5 w-3.5 text-moss" aria-hidden />
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
          {title} · {images.length}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {images.map((image) => (
          <a
            key={image.id}
            href={`/api/issues/${issueId}/images/${image.id}`}
            target="_blank"
            rel="noreferrer"
            className="group relative block overflow-hidden rounded-[3px] border border-line bg-ivory"
          >
            <Image
              src={`/api/issues/${issueId}/images/${image.id}`}
              alt={`${title} photo`}
              width={480}
              height={360}
              unoptimized
              className="h-32 w-full object-cover transition-opacity duration-150 group-hover:opacity-90 sm:h-40"
            />
            <span className="sr-only">Open photo in a new tab</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function IssueGallery({
  issueId,
  images,
}: {
  issueId: string;
  images: GalleryImage[];
}) {
  const report = images.filter((image) => image.kind === "REPORT");
  const completion = images.filter((image) => image.kind === "COMPLETION");

  if (report.length === 0 && completion.length === 0) return null;

  return (
    <div className="space-y-5">
      <Gallery issueId={issueId} title="Reported" images={report} />
      <Gallery issueId={issueId} title="Completion" images={completion} />
    </div>
  );
}
