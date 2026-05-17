// src/models/Requests.ts
import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../utils/sequelize";

export interface RequestsAttributes {
	id: number;
	email: string;
	phone: string;
	name: string;
	userId?: number;
	files?: string[];
	problemDescription?: string;
	status: "pending" | "confirmed";
	createdAt?: Date;
	updatedAt?: Date;
}

export interface RequestsCreationAttributes extends Optional<
	RequestsAttributes,
	"id" | "createdAt" | "updatedAt"
> {}

class Requests extends Model<RequestsAttributes, RequestsCreationAttributes> {
	declare id: number;
	declare email: string;
	declare phone: string;
	declare name: string;
	declare userId?: number | undefined;
	declare files: string[] | null;
	declare problemDescription: string | null;
	declare status: "pending" | "confirmed";
	declare readonly createdAt: Date;
	declare readonly updatedAt: Date;
}

Requests.init(
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		userId: {
			type: DataTypes.INTEGER,
			allowNull: true,
			references: {
				model: "users",
				key: "id",
			},
		},
		email: {
			type: DataTypes.STRING(255),
			allowNull: false,
			validate: { isEmail: true },
		},
		phone: {
			type: DataTypes.STRING(20),
			allowNull: false,
			validate: {
				is: [
					/^\+7\d{10}$/,
					"Please enter a valid Russian phone number",
				],
			},
		},
		name: {
			type: DataTypes.STRING(100),
			allowNull: false,
			validate: { len: [2, 100] },
		},
		files: {
			type: DataTypes.JSON,
			allowNull: true,
			get(this: Requests) {
				const raw = this.getDataValue("files") as unknown as
					| string
					| null;
				return raw ? (JSON.parse(raw) as string[]) : null;
			},
			set(this: Requests, value: string[] | string | null) {
				const rawValue =
					typeof value === "string"
						? value
						: value
							? JSON.stringify(value)
							: null;
				this.setDataValue("files", rawValue as any); // Bypasses strict TS check for Sequelize raw values
			},
		},
		problemDescription: {
			type: DataTypes.TEXT,
			allowNull: true,
		},
		status: {
			type: DataTypes.ENUM("pending", "confirmed"),
			allowNull: false,
			defaultValue: "pending",
		},
	},
	{
		sequelize,
		tableName: "requests",
		timestamps: true,
	},
);

export default Requests;
