import { CopyButton } from "./copy-button";
import { buildUrl } from "~/url/url-builder";

export function ShortenedUrl({ shortCode }: { shortCode: string }) {
  const shortedned = buildUrl(shortCode)

  return (
    <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-md">
        <p className="text-sm font-medium text-green-800 mb-2">
          Your shortened URL:
        </p>
        <div className="flex items-center gap-2">
          <a
            href={shortedned}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 break-all font-mono text-sm flex-1"
          >
            {shortedned}
          </a>
            <CopyButton text={shortedned} />
        </div>
    </div>
  );
}