export interface UserRegisterReq {
	firstName?: string;
	lastName?: string;
	email: string;
	password: string;
}

export interface UserLoginReq {
	email: string;
	password: string;
}
