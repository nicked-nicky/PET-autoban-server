interface Response {
	success: boolean;
	code: number;
	message: string;
}

export interface UserAuthResponse extends Response {
	user?: {
		firstName?: string;
		lastName?: string;
		email: string;
	};
}
