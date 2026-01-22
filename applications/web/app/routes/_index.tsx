import { useActionData } from "react-router";
import type { Route } from "./+types/_index";
import { shortenUrl } from "../lib/api.js";
import { ShortenedUrl } from "~/components/url-shortener/shortened-url";
import { UrlForm } from "~/components/url-shortener/url-form";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const url = formData.get("url") as string;

  if (!url) return { error: "URL is required" } 

  try {
    const result = await shortenUrl(url);
    return { shortCode: result.shortCode };
  } catch (error) {
    const errorMessage = error instanceof Error 
      ? error.message 
      : typeof error === 'string' 
        ? error 
        : "Failed to shorten URL. Please make sure the backend server is running.";
    return {
      error: errorMessage,
    };
  }
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "URL Shortener" },
    { name: "description", content: "Shorten your URLs quickly and easily" },
  ];
}


export default function Index() {
  const actionData = useActionData<typeof action>();

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-lg">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">URL Shortener</h1>
        <UrlForm />
        {actionData?.shortCode && <ShortenedUrl shortCode={actionData.shortCode} />}
        {actionData?.error && (
          <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-800">{actionData.error}</p>
          </div>
        )}
      </div>
    </main>
  );
}
