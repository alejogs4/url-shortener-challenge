import { Link, useSearchParams } from "react-router";
import type { Route } from "./+types/urls";
import { listUrls } from "../lib/api.js";
import { UrlTable } from "~/components/url-list/url-table";
import { UrlPagination } from "~/components/url-list/url-pagination";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get("page") || "1", 10);
  const limit = parseInt(url.searchParams.get("limit") || "10", 10);

  try {
    const data = await listUrls(page, limit);
    return data;
  } catch (error) {
    return {
      urls: [],
      total: 0,
      page: 1,
      limit: 10,
    };
  }
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "URLs - URL Shortener" },
    { name: "description", content: "View all shortened URLs" },
  ];
}

export default function Urls({ loaderData }: Route.ComponentProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const limit = loaderData.limit;
  const totalPages = Math.ceil(loaderData.total / limit);

  const handlePageChange = (newPage: number) => {
    setSearchParams({ page: newPage.toString() });
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Shortened URLs</h1>
          {loaderData.urls.length === 0 ? (
            <p className="text-gray-600 text-center py-8">
              No URLs found. <Link to="/" className="text-blue-600 hover:underline">Create one</Link>
            </p>
          ) : (
            <>
              <UrlTable urls={loaderData.urls} />
              {totalPages > 1 && (
                <UrlPagination currentPage={currentPage} totalPages={totalPages} handlePageChange={handlePageChange} />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
