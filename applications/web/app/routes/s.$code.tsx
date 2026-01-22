import { redirect } from "react-router";
import type { Route } from "./+types/s.$code";
import { getUrlByCode } from "../lib/api.js";

export async function loader({ params }: Route.LoaderArgs) {
  const { code } = params;

  try {
    const originalUrl = await getUrlByCode(code);
    return redirect(originalUrl);
  } catch (error) {
    throw new Response("Not Found", { status: 404 });
  }
}
