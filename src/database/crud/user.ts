import { DatabaseError, ValidationError } from "../../errors/instances";
import { UserRegisterReq } from "../../types/requests";
import Requests from "../models/Requests";
import User from "../models/User";

export async function createUser(data: UserRegisterReq) {
	const existing = await User.findOne({ where: { email: data.email } });
	if (existing) throw new ValidationError("Email is already taken.");

	try {
		return await User.create({
			firstName: data.firstName,
			lastName: data.lastName,
			email: data.email,
			password: data.password,
		});
	} catch (e: any) {
		throw new DatabaseError(`Failed to create user: ${e.message}`);
	}
}

export async function getUserById(id: number): Promise<User> {
	const user = await User.findByPk(id);
	if (!user) throw new DatabaseError(`No user with id ${id} was found`);
	return user;
}

export async function getUserByEmail(email: string): Promise<User> {
	const user = await User.findOne({ where: { email } });
	if (!user) throw new DatabaseError(`No user with email ${email} was found`);
	return user;
}

export async function getUsers(limit: number = 20, offset: number = 0) {
	return await User.findAll({ limit, offset, order: [["id", "DESC"]] });
}

export async function getUserWithRequests(userId: number) {
	try {
		const user = await User.findByPk(userId, {
			include: [
				{
					model: Requests,
					as: "requests",
					attributes: [
						"id",
						"name",
						"phone",
						"problemDescription",
						"files",
						"status",
						"createdAt",
					],
				},
			],
			attributes: { exclude: ["password"] },
		});
		if (!user) throw new DatabaseError(`User with id ${userId} not found`);
		return user;
	} catch (e: any) {
		throw new DatabaseError(
			`Failed to fetch user with requests: ${e.message}`,
		);
	}
}
