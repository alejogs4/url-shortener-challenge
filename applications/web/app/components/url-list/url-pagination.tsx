type UrlPaginationProps = {
	currentPage: number;
	totalPages: number;
	handlePageChange: (page: number) => void;
}

export function UrlPagination({ currentPage, totalPages, handlePageChange }: UrlPaginationProps) {
	return (
		<div className="mt-6 flex justify-center items-center gap-2">
			<button
				onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
				disabled={currentPage === 1}
				className="px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
			>
				Previous
			</button>
			<span className="text-gray-700">
				Page {currentPage} of {totalPages}
			</span>
			<button
				onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
				disabled={currentPage === totalPages}
				className="px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
			>
				Next
			</button>
		</div>
	)
}