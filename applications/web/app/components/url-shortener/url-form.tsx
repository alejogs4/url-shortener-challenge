import { Form, useNavigation } from "react-router";

export function UrlForm() {
	const navigation = useNavigation();
	const isSubmitting = navigation.state === "submitting";

	return (
		<Form method="post" className="flex flex-col gap-4">
			<input
				type="text"
				name="url"
				placeholder="Enter your URL here..."
				required
				disabled={isSubmitting}
				className="w-full px-4 py-3 text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
			/>

			<button
				type="submit"
				disabled={isSubmitting}
				className="w-full px-4 py-3 text-base bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors font-medium disabled:bg-blue-400 flex items-center justify-center gap-2 cursor-pointer"
			>
				{isSubmitting ? <LoadingSpinner /> : "Shorten URL"}
			</button>
		</Form>
	)
}

function LoadingSpinner() {
	return (
		<>
			<svg
				className="animate-spin h-5 w-5 text-white"
				xmlns="http://www.w3.org/2000/svg"
				fill="none"
				viewBox="0 0 24 24"
			>
				<circle
					className="opacity-25"
					cx="12"
					cy="12"
					r="10"
					stroke="currentColor"
					strokeWidth="4"
				></circle>
				<path
					className="opacity-75"
					fill="currentColor"
					d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
				></path>
			</svg>
			<span>Shortening...</span>
		</>
	);
}