// Custom Base Error (Optional, useful for filtering app-specific errors)
export class AppError extends Error {
	constructor(message: string) {
		super(message);
		this.name = this.constructor.name;
	}
}

// Specific Custom Errors
export class ValidationError extends AppError {
	constructor(message: string) {
		super(message);
	}
}

export class DatabaseError extends AppError {
	constructor(message: string) {
		super(message);
	}
}
