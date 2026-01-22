import type { UrlInformation } from "@url-shortener/engine";
import { useState } from "react";
import { buildUrl } from "~/url/url-builder";

type UrlTableProps = {
	urls: UrlInformation[];
}

export function UrlTable({ urls }: UrlTableProps) {
	const [urlsList, setUrlsList] = useState(urls || []);

	const handleUrlClick = (shortenedURL: string) => {
		updateUrlClickCount(shortenedURL);
		window.open(buildUrl(shortenedURL), "_blank");
	}

	const updateUrlClickCount = (shortenedURL: string) => {
		setUrlsList(urlsList.map((url) => url.shortenedURL === shortenedURL ? { ...url, stats: { clickCount: url.stats.clickCount + 1 } } : url));
	}

	return (
		<div className="overflow-x-auto">
			<table className="w-full border-collapse">
				<thead>
					<tr className="border-b border-gray-200">
						<th className="text-left py-3 px-4 font-semibold text-gray-700">
							Original URL
						</th>
						<th className="text-left py-3 px-4 font-semibold text-gray-700">
							Shortened URL
						</th>
						<th className="text-left py-3 px-4 font-semibold text-gray-700">
							Click Count
						</th>
					</tr>
				</thead>
				<tbody>
					{urlsList.map((urlInfo) => (
						<tr
							key={urlInfo.shortenedURL}
							className="border-b border-gray-100 hover:bg-gray-50"
						>
							<td className="py-3 px-4">
								<a
									href={urlInfo.url}
									target="_blank"
									rel="noopener noreferrer"
									className="text-blue-600 hover:text-blue-800 break-all text-sm"
								>
									{urlInfo.url}
								</a>
							</td>
							<td className="py-3 px-4">
								<button
									onClick={() => handleUrlClick(urlInfo.shortenedURL)}
									className="text-blue-600 font-mono text-sm hover:underline cursor-pointer"
								>
									{buildUrl(urlInfo.shortenedURL)}
								</button>
							</td>
							<td className="py-3 px-4 text-gray-700">
								{urlInfo.stats.clickCount}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}