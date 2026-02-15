import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../db/db";

interface ReplicaAttributes {
  id: number;
  text: string;
  topics: string;
  types: string; // JSON строка с массивом типов: ["факт", "мнение", "чувства"]
}

interface ReplicaCreationAttributes extends Optional<ReplicaAttributes, "id"> {}

export class Replica extends Model<ReplicaAttributes, ReplicaCreationAttributes>
  implements ReplicaAttributes {
  public id!: number;
  public text!: string;
  public topics!: string;
  public types!: string;
}

Replica.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    text: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    topics: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    types: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: '[]', // По умолчанию пустой массив
    },
  },
  {
    sequelize,
    modelName: "Replica",
    tableName: "replicas",
    timestamps: false, // Отключаем createdAt и updatedAt
  }
);