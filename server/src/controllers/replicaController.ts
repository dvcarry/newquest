import { Request, Response } from "express";
import { Replica } from "../models/Replica";
import { sequelize } from "../db/db";
import { Op } from "sequelize";

export const getRandomReplica = async (req: Request, res: Response) => {
  try {
    // Получаем случайную запись из таблицы replicas
    const randomReplica = await Replica.findOne({
      order: sequelize.random(),
    });

    if (!randomReplica) {
      return res.status(404).json({
        status: "failed",
        message: "Реплики не найдены",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        replica: randomReplica,
      },
    });
  } catch (error) {
    console.error("Ошибка при получении случайной реплики:", error);
    res.status(500).json({
      status: "error",
      message: "Внутренняя ошибка сервера",
    });
  }
};

export const getAllReplicas = async (req: Request, res: Response) => {
  try {
    const replicas = await Replica.findAll({
      order: [['id', 'ASC']],
    });

    res.status(200).json({
      status: "success",
      data: {
        replicas,
      },
    });
  } catch (error) {
    console.error("Ошибка при получении всех реплик:", error);
    res.status(500).json({
      status: "error",
      message: "Внутренняя ошибка сервера",
    });
  }
};

export const deleteReplica = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const replica = await Replica.findByPk(id);
    
    if (!replica) {
      return res.status(404).json({
        status: "failed",
        message: "Реплика не найдена",
      });
    }

    await replica.destroy();

    res.status(200).json({
      status: "success",
      message: "Реплика успешно удалена",
    });
  } catch (error) {
    console.error("Ошибка при удалении реплики:", error);
    res.status(500).json({
      status: "error",
      message: "Внутренняя ошибка сервера",
    });
  }
};

export const getRandomReplicaByType = async (req: Request, res: Response) => {
  try {
    const { type } = req.query;
    
    let whereClause = {};
    
    if (type && typeof type === 'string') {
      // Поиск записей, которые содержат указанный тип
      whereClause = {
        types: {
          [Op.like]: `%"${type}"%`
        }
      };
    }

    const randomReplica = await Replica.findOne({
      where: whereClause,
      order: sequelize.random(),
    });

    if (!randomReplica) {
      return res.status(404).json({
        status: "failed",
        message: type ? `Реплики с типом "${type}" не найдены` : "Реплики не найдены",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        replica: randomReplica,
      },
    });
  } catch (error) {
    console.error("Ошибка при получении случайной реплики по типу:", error);
    res.status(500).json({
      status: "error",
      message: "Внутренняя ошибка сервера",
    });
  }
};

export const updateReplica = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { text, topics, types } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({
        status: "failed",
        message: "Поле text обязательно для заполнения",
      });
    }

    const replica = await Replica.findByPk(id);
    
    if (!replica) {
      return res.status(404).json({
        status: "failed",
        message: "Реплика не найдена",
      });
    }

    // Валидация типов
    let validatedTypes = '[]';
    if (types && Array.isArray(types)) {
      const allowedTypes = ['факт', 'мнение', 'чувства'];
      const filteredTypes = types.filter(type => allowedTypes.includes(type));
      validatedTypes = JSON.stringify(filteredTypes);
    }

    await replica.update({
      text: text.trim(),
      topics: topics || null,
      types: validatedTypes,
    });

    res.status(200).json({
      status: "success",
      message: "Реплика успешно обновлена",
      data: {
        replica,
      },
    });
  } catch (error) {
    console.error("Ошибка при обновлении реплики:", error);
    res.status(500).json({
      status: "error",
      message: "Внутренняя ошибка сервера",
    });
  }
};
