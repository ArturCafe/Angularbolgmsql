import fs from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises'
import crypto from 'crypto';

const saveFile = async (file, uploadDir) => {
  const fileName = `${Date.now()}-${file.filename}`;
  const targetPath = path.join(uploadDir, fileName);

  if (file.filepath) {
    await pipeline(
      createReadStream(file.filepath),
      createWriteStream(targetPath)
    );
    try { await fs.unlink(file.filepath); } catch {}
  } else {
    const buffer = await file.toBuffer();
    await fs.writeFile(targetPath, buffer);
  }

  // Возвращаем ТОЛЬКО имя файла, без всяких "uploads/"
  return fileName; 
};

export const createPhotoController = async (req, reply) => {
<<<<<<< HEAD
  const db = req.server.mysql;

  try {
    // 1. Получаем текстовые данные
    const name = req.body.name?.value;
    const description = req.body.description?.value;
    const postedBy = req.body.postedBy?.value;
    const category_id = req.body.category?.value;
=======
  
  try {
    // если используешь обычный JSON
    // Если используешь multipart (как в твоем примере с .value):
    const nameVal = req.body.name?.value;
    const postedByVal = req.body.postedBy?.value;
>>>>>>> primu-in-lucru

    if (!name || !postedBy || !category_id) {
      return reply.code(400).send({ error: "Missing required fields" });
    }

    // 2. Создаем ID для поста
    const postId = crypto.randomBytes(12).toString('hex');

    // 3. Сохраняем пост (сначала пост, потом фото из-за Foreign Key)
    await db.query(
      "INSERT INTO posts (id, name, description, postedBy, category_id) VALUES (?, ?, ?, ?, ?)",
      [postId, name, description, postedBy, category_id]
    );

    // 4. ОБРАБОТКА ФОТО (Исправленная логика)
    const uploadDir = path.join(process.cwd(), 'uploads/photo');
    await fs.mkdir(uploadDir, { recursive: true });

    // В Fastify Multipart файлы могут быть в req.body[fieldName]
    const photoField = req.body.photo;

    if (photoField) {
      // Превращаем в массив, если это один файл
      const files = Array.isArray(photoField) ? photoField : [photoField];

      for (const file of files) {
        // ВАЖНО: Проверяем, что это действительно файл (у него есть свойство .file или .filename)
        if (file.file || file.filename) {
          const fileName = await saveFile(file, uploadDir);
          
          // Сохраняем в БД
          await db.query(
            "INSERT INTO post_media (post_id, file_url, file_type) VALUES (?, ?, ?)",
            [postId, fileName, 'photo']
          );
          console.log(`Файл ${fileName} успешно записан в БД для поста ${postId}`);
        }
      }
    } else {
      console.log("Поле 'photo' не найдено в запросе");
    }

    return reply.code(201).send({ 
      success: true, 
      message: "Post created successfully", 
      postId 
    });

  } catch (error) {
    console.error("Full Controller Error:", error);
    return reply.code(500).send({ error: error.message });
  }
};


export const createVideoController = async (req, reply) => {
  const db = req.server.mysql;

  try {
    // 1. Извлекаем текстовые поля из multipart body
    const name = req.body.name?.value;
    const postedBy = req.body.postedBy?.value; // Это должен быть существующий ID в таблице users
    const description = req.body.description?.value;
    const category_id = req.body.category?.value;

    // Логируем для отладки, если будет ошибка Foreign Key
    console.log("Данные для вставки:", { name, postedBy, description, category_id });

    // Валидация текстовых полей
    if (!name || !postedBy || !description || !category_id) {
      return reply.code(400).send({ error: "All fields are required (name, postedBy, description, category)" });
    }

    // ВАЖНО: Проверяем, существует ли пользователь в таблице users
    // Это предотвратит ошибку "foreign key constraint fails"
    const [userCheck] = await db.query("SELECT id FROM users WHERE id = ?", [postedBy]);
    if (userCheck.length === 0) {
      return reply.code(400).send({ error: `User with ID ${postedBy} not found. Check your authentication.` });
    }

    // Генерируем уникальный ID для поста
    const postId = crypto.randomBytes(12).toString('hex');

    // 2. Вставляем основной пост
    await db.query(
      "INSERT INTO posts (id, name, description, postedBy, category_id) VALUES (?, ?, ?, ?, ?)",
      [postId, name, description, postedBy, category_id]
    );

    // 3. Обработка видеофайлов
    const uploadDir = path.join(process.cwd(), 'uploads/video');
    await fs.mkdir(uploadDir, { recursive: true });

    const videoField = req.body.video;

    if (videoField) {
      // Превращаем в массив, если пришел один файл
      const files = Array.isArray(videoField) ? videoField : [videoField];

      for (const file of files) {
        // Проверяем, что это файл, а не пустое поле
        if (file && (file.file || file.filename)) {
          
          // Вызываем твою функцию сохранения файла
          // Убедись, что saveFile возвращает только имя файла (например, "123-video.mp4")
          const fileName = await saveFile(file, uploadDir);
          
          // Сохраняем связь видео с постом в таблицу post_media
          await db.query(
            "INSERT INTO post_media (post_id, file_url, file_type) VALUES (?, ?, ?)",
            [postId, fileName, 'video']
          );
          
          console.log(`Файл ${fileName} сохранен для поста ${postId}`);
        }
      }
    } else {
      console.log("Видеофайл не был загружен");
    }

    // Успешный ответ
    return reply.code(201).send({ 
      message: "Video post created successfully", 
      postId 
    });

  } catch (error) {
    console.error("Video Controller Error:", error);
    
    // Если ошибка связана с базой данных (Foreign Key)
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return reply.code(400).send({ error: "Foreign key error: User or Category does not exist" });
    }

    return reply.code(500).send({
      error: error.message || "Internal Server Error"
    });
  }
};

////////////////

export const updatePostController = async (req, reply) => {
  const db = req.server.mysql;
  const { id } = req.params;

  try {
    // 1. Проверяем, существует ли пост
    const [rows] = await db.query("SELECT * FROM posts WHERE id = ?", [id]);
    const existingPost = rows[0];

    if (!existingPost) {
      return reply.code(404).send({ success: false, message: "Post not found" });
    }

    // 2. Собираем данные для обновления таблицы posts
    const name = req.body.name?.value || existingPost.name;
    const description = req.body.description?.value || existingPost.description;
    const category_id = req.body.category?.value || existingPost.category_id;
    const postedBy = req.body.postedBy?.value || existingPost.postedBy;

    await db.query(
      "UPDATE posts SET name = ?, description = ?, category_id = ?, postedBy = ? WHERE id = ?",
      [name, description, category_id, postedBy, id]
    );

    // 3. Работа с файлами (фото или видео)
    let fieldName = req.body.photo ? "photo" : (req.body.video ? "video" : null);

    if (fieldName) {
      const currentUploadDir = path.join(process.cwd(), `uploads/${fieldName}`);
      const incomingData = req.body[fieldName];
      const files = Array.isArray(incomingData) ? incomingData : [incomingData];
      let newFilesNames = [];

      for (const file of files) {
        if (file && (file.file || file.filename)) {
          const fileName = await saveFile(file, currentUploadDir);
          newFilesNames.push(fileName);
        }
      }

      if (newFilesNames.length > 0) {
        // а) Находим старые файлы в БД, чтобы удалить их с диска
        const [oldMedia] = await db.query(
          "SELECT file_url FROM post_media WHERE post_id = ? AND file_type = ?",
          [id, fieldName === "photo" ? "photo" : "video"]
        );

        for (const media of oldMedia) {
          try {
            await fs.unlink(path.join(currentUploadDir, media.file_url));
          } catch (err) {
            console.error(`Nu s-a putut șterge fișierul vechi: ${media.file_url}`);
          }
        }

        // б) Удаляем старые записи из таблицы post_media
        await db.query(
          "DELETE FROM post_media WHERE post_id = ? AND file_type = ?",
          [id, fieldName === "photo" ? "photo" : "video"]
        );

        // в) Вставляем новые записи
        for (const fileName of newFilesNames) {
          await db.query(
            "INSERT INTO post_media (post_id, file_url, file_type) VALUES (?, ?, ?)",
            [id, fileName, fieldName === "photo" ? "photo" : "video"]
          );
        }
      }
    }

    return reply.send({ success: true, message: "Post updated successfully" });

  } catch (error) {
    console.error("Update Error:", error);
    return reply.code(500).send({ success: false, error: error.message });
  }
};

//////////////////////////

export const deletePostsController = async (req, reply) => {
  const db = req.server.mysql;

  try {
    const { selectedIds } = req.body;

    if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
      return reply.code(400).send({
        success: false,
        message: "Invalid selectedIds. It must be a non-empty array."
      });
    }

    // 1. Находим все файлы (фото и видео), связанные с этими постами
    // Используем IN (?) для массового поиска
    const [mediaFiles] = await db.query(
      "SELECT file_url, file_type FROM post_media WHERE post_id IN (?)",
      [selectedIds]
    );

    // 2. Физическое удаление файлов с диска
    if (mediaFiles.length > 0) {
      await Promise.all(mediaFiles.map(async (media) => {
        // Выбираем папку в зависимости от типа файла
        const folder = media.file_type === 'video' ? 'uploads/video' : 'uploads/photo';
        const filePath = path.resolve(process.cwd(), folder, media.file_url);
        
        try {
          await fs.unlink(filePath);
          console.log(`Deleted file: ${media.file_url}`);
        } catch (err) {
          if (err.code !== 'ENOENT') { // Игнорируем ошибку, если файла и так нет
            console.error(`Error deleting ${media.file_url}:`, err.message);
          }
        }
      }));
    }

    // 3. Удаляем посты из БД
    // Если в таблице post_media стоит ON DELETE CASCADE, 
    // записи о файлах удалятся автоматически при удалении поста.
    const [result] = await db.query(
      "DELETE FROM posts WHERE id IN (?)",
      [selectedIds]
    );

    if (result.affectedRows === 0) {
      return reply.code(404).send({
        success: false,
        message: "No posts found to delete."
      });
    }

    return reply.code(200).send({
      success: true,
      message: `Successfully deleted ${result.affectedRows} posts and their media.`
    });

  } catch (error) {
    console.error("Delete Error:", error);
    return reply.code(500).send({
      success: false,
      message: "Internal server error during deletion.",
      error: error.message
    });
  }
};




