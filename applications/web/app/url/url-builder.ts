export function buildUrl(shortCode: string) {
    if (typeof window === "undefined") {
        return `${process.env.PUBLIC_URL}/s/${shortCode}`
    }

	return `${window.location.origin}/s/${shortCode}`
}