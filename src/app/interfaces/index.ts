export type TMeta = {
	page: number;
	limit: number;
	total: number;
	totalPages: number;
};

export type TPaginationOptions = {
	page?: number;
	limit?: number;
	sortBy?: string;
	sortOrder?: "asc" | "desc";
};
