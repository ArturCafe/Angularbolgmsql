

import crypto from 'crypto';


export const createCategoryController = async (req, reply) => {
  const db = req.server.mysql; // Accesăm baza de date

  try {
    const { name } = req.body;

    // 1. Validare
    if (!name) {
      return reply.code(400).send({ message: "Name is required" });
    }

    // 2. Verificăm dacă există deja categoria (SELECT)
    const [existingRows] = await db.query(
      "SELECT * FROM categories WHERE name = ?", 
      [name]
    );

    if (existingRows.length > 0) {
      return reply.code(200).send({
        success: false,
        message: "Category Already Exists",
      });
    }

    // 3. Generăm un ID complex (Hex de 24 caractere)
    const categoryId = crypto.randomBytes(12).toString('hex');

    // 4. Inserăm în MariaDB (INSERT)
    await db.query(
      "INSERT INTO categories (id, name) VALUES (?, ?)",
      [categoryId, name]
    );

    return reply.code(201).send({
      success: true,
      message: "New category created",
      category: {
        id: categoryId,
        name
      },
    });

  } catch (error) {
    req.log.error('Error creating category:', error);
    return reply.code(500).send({ 
      success: false, 
      message: "Internal server error", 
      error: error.message 
    });
  }
};

export const updateCategoryController = async (req, reply) => {
  const db = req.server.mysql; // Подключаем базу данных

  try {
    const { name } = req.body;
    const { id } = req.params;

    if (!name) {
      return reply.code(400).send({ message: "Name is required" });
    }

    // Выполняем обновление в MariaDB
    const [result] = await db.query(
      "UPDATE categories SET name = ? WHERE id = ?",
      [name, id]
    );

    // Проверяем, была ли обновлена хоть одна строка
    if (result.affectedRows === 0) {
      return reply.code(404).send({ 
        success: false, 
        message: "Category not found" 
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Category Updated Successfully",
      category: { id, name } // Возвращаем обновленные данные
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error while updating category",
      error: error.message
    });
  }
};


export const categoryController = async (req, reply) => {
  const db = req.server.mysql; // Luăm conexiunea din Fastify

  try {
    // În loc de find({}), folosim SELECT * pentru a lua toate rândurile
    const [rows] = await db.query("SELECT * FROM categories");

    return reply.code(200).send({
      success: true,
      message: "All Categories List",
      category: rows, // 'rows' este array-ul cu categoriile din SQL
    });
  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      error: error.message,
      message: "Error while getting all categories",
    });
  }
};



//delete category
export const deleteCategoryController = async (req, reply) => {
  const db = req.server.mysql; // Obținem conexiunea la bază

  try {
    const { id } = req.params;

    // Executăm ștergerea în MariaDB
    const [result] = await db.query("DELETE FROM categories WHERE id = ?", [id]);

    // Verificăm dacă categoria chiar exista
    if (result.affectedRows === 0) {
      return reply.code(404).send({
        success: false,
        message: "Category not found",
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Category Deleted Successfully",
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error while deleting category",
      error: error.message,
    });
  }
};

export const singleCategoryController = async (req, reply) => {
  const db = req.server.mysql; // Получаем доступ к базе данных

  try {
    const { slug } = req.params;

    // В SQL используем SELECT с параметром ?
    const [rows] = await db.query("SELECT * FROM categories WHERE slug = ?", [slug]);
    
    // MariaDB возвращает массив, поэтому берем первый элемент
    const category = rows[0];

    if (!category) {
      return reply.code(404).send({
        success: false,
        message: "Category not found",
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Get Single Category Successfully",
      category,
    });
  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error While getting Single Category",
      error: error.message,
    });
  }
};
