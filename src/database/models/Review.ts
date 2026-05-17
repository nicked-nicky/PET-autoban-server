import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../utils/sequelize";

export interface ReviewAttributes {
	id: number;
	name: string;
	rating: 0 | 1 | 2 | 3 | 4 | 5;
	body: string;
}

export interface ReviewCreationAttributes extends Optional<
	ReviewAttributes,
	"id"
> {}

class Review extends Model<ReviewAttributes, ReviewCreationAttributes> {
	declare id: number;
	declare name: string;
	declare rating: 0 | 1 | 2 | 3 | 4 | 5;
	declare body: string;
}

Review.init(
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		name: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		rating: {
			type: DataTypes.INTEGER,
			allowNull: false,
			validate: {
				min: 0,
				max: 5,
			},
		},
		body: {
			type: DataTypes.TEXT,
			allowNull: false,
		},
	},
	{
		sequelize,
		tableName: "reviews",
	},
);

export default Review;
