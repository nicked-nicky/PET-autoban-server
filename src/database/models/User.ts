import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../utils/sequelize";
import Requests from "./Requests";

export type UserRole = "user" | "admin";

export interface UserAttributes {
	id: number;
	firstName?: string;
	lastName?: string;
	email: string;
	password: string;
	role: UserRole;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface UserCreationAttributes extends Optional<
	UserAttributes,
	"id" | "role" | "createdAt" | "updatedAt"
> {}

class User
	extends Model<UserAttributes, UserCreationAttributes>
	implements UserAttributes
{
	declare id: number;
	declare firstName?: string;
	declare lastName?: string;
	declare email: string;
	declare password: string;
	declare role: UserRole;
	declare readonly createdAt: Date;
	declare readonly updatedAt: Date;
}

User.init(
	{
		id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
		firstName: { type: DataTypes.STRING(40), allowNull: true },
		lastName: { type: DataTypes.STRING(40), allowNull: true },
		email: {
			type: DataTypes.STRING(255),
			unique: true,
			allowNull: false,
			validate: { isEmail: true },
		},
		password: { type: DataTypes.STRING(60), allowNull: false },
		role: {
			type: DataTypes.ENUM("user", "admin"),
			allowNull: false,
			defaultValue: "user",
		},
	},
	{ sequelize, tableName: "users", timestamps: true },
);

// Associations defined here ONLY
User.hasMany(Requests, { foreignKey: "userId", as: "requests" });
Requests.belongsTo(User, { foreignKey: "userId", as: "user" });

export default User;
