
import fs from "fs";
import path from "path";


import dotenv from "dotenv";
import crypto from 'crypto';


dotenv.config();



export const getPostsCategoryController = async (req, reply) => {
  const db = req.server.mysql;

  try {
    const { id } = req.params; // ID категории
    const { page = 1, limit = 5 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const pageSize = Number(limit);

    if (!id) {
      return reply.code(400).send({ success: false, message: "Category ID is required" });
    }

    // 1. Считаем общее количество постов в этой категории (для пагинации)
    const [countResult] = await db.query(
      "SELECT COUNT(*) as total FROM posts WHERE category_id = ?", 
      [id]
    );
    const total = countResult[0].total;

    // 2. Получаем посты с JOIN и фильтром по category_id
    const [rows] = await db.query(`
      SELECT 
        p.*, 
        u.name as authorName, 
        c.name as categoryName,
       (SELECT GROUP_CONCAT(file_url) 
 FROM post_media 
 WHERE post_id = p.id) as media

      FROM posts p
      LEFT JOIN users u ON p.postedBy = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.category_id = ?
      ORDER BY p.createdAt DESC
      LIMIT ? OFFSET ?
    `, [id, pageSize, skip]);

    // 3. Форматируем медиа (разделяем фото и видео)
    const formattedPosts = rows.map(post => {
      // Используем post.media, потому что так называется колонка в твоём SELECT
const files = post.media ? post.media.split(',') : [];

      return {
        ...post,
        video: files.filter(f => f.toLowerCase().match(/\.(mp4|webm|ogg)$/)),
        photo: files.filter(f => f.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/))
      };
    });

    // 4. Отправляем ответ
    return reply.code(200).send({
      success: true,
      message: "Posts fetched successfully",
      total,
      currentPage: Number(page),
      totalPages: Math.ceil(total / pageSize),
      posts: formattedPosts,
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error while fetching posts by category",
      error: error.message,
    });
  }
};

export const getPostsController = async (req, reply) => {
  const db = req.server.mysql;

  try {

const currentUserId = req.user?.id || null; 

const [posts] = await db.query(`
      SELECT 
        p.*, 
        u.name as authorName, 
        c.name as categoryName,
        (SELECT GROUP_CONCAT(file_url) FROM post_media WHERE post_id = p.id) as photos,
        (SELECT COUNT(*) FROM comments WHERE commentPost = p.id) as commentsCount,
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likesCount,
        IF((SELECT COUNT(*) FROM post_likes WHERE post_id = p.id AND user_id = ?) > 0, 1, 0) as isLiked
      FROM posts p
      LEFT JOIN users u ON p.postedBy = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.createdAt DESC
    `, [currentUserId]);

    // Исправленный блок map
    const formattedPosts = posts.map(post => {
      // 1. Объявляем переменную
      const files = post.photos ? post.photos.split(',') : [];

      // 2. Возвращаем новый объект
      return {
        ...post,
        video: files.filter(file => file.toLowerCase().match(/\.(mp4|webm|ogg)$/)),
        photo: files.filter(file => file.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/))
      };
    }); // Правильное закрытие map

<<<<<<< HEAD
    return reply.send({
      success: true,
      posts: formattedPosts
=======
    // Преобразуем параметры пагинации в числа
    const page = parseInt(currentPage, 10);
    const pageSize = parseInt(limit, 10);

    // 4. Получаем общее количество и сами посты
    const [postsCount, posts] = await Promise.all([
      postModel.countDocuments(filter),
      postModel.find(filter)
        .populate('category') // Если хочешь видеть названия категорий, а не только ID
       .populate({
      path: 'comments',
     //populate: { path: 'postedBy', select: 'name avatar' } 
    })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .sort({ createdAt: -1 }) 
    ]);

   
    return reply.code(200).send({
      posts,
      totalPosts: postsCount,
      totalPages: Math.ceil(postsCount / pageSize),
      currentPage: page
>>>>>>> primu-in-lucru
    });

  } catch (error) {
    req.log.error(error);
    return reply.code(500).send({ 
      success: false, 
      message: "Error fetching posts with media",
      error: error.message 
    });
  }
};

export const getPostIdController = async (req, reply) => {
  const db = req.server.mysql;

  try {
    const { id } = req.params;

    // 1. SQL запрос с JOIN для получения категории и автора, а также подзапрос для медиа
    const [rows] = await db.query(`
      SELECT 
        p.*, 
        u.name as authorName, 
        c.name as categoryName,
        (SELECT GROUP_CONCAT(file_url) 
         FROM post_media 
         WHERE post_id = p.id) as photos
      FROM posts p
      LEFT JOIN users u ON p.postedBy = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, [id]);

    const post = rows[0];

    if (!post) {
      return reply.code(404).send({ message: "Postarea nu a fost găsită" });
    }

    // 2. Форматируем медиа файлы (разбиваем строку на массивы video и photo)
    const files = post.photos ? post.photos.split(',') : [];
    
    const formattedPost = {
      ...post,
      video: files.filter(file => file.toLowerCase().match(/\.(mp4|webm|ogg)$/)),
      photo: files.filter(file => file.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/))
    };

    // 3. Отправляем результат
    return reply.code(200).send({ post: formattedPost });

  } catch (error) {
    req.log.error('Error fetching post by ID:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};

export const getCommentaryController = async (req, reply) => {
  const db = req.server.mysql;
  try {
    const { id } = req.params;
    // Читаем offset из query параметров (?offset=X)
    const offset = parseInt(req.query.offset) || 0;
    const limit = 5; // Порция по 5 штук

    // ИСПРАВЛЕНО: Убрана лишняя строка и лишняя запятая
    const [comments] = await db.query(`
      SELECT 
        c.*, 
        u.name as userName
      FROM comments c
      LEFT JOIN users u ON c.userComment = u.id
      WHERE c.commentPost = ?
      ORDER BY c.createdAt DESC
      LIMIT ? OFFSET ?
    `, [id, limit, offset]);

    return reply.send(comments);
  } catch (error) {
    req.log.error(error);
    return reply.code(500).send({ error: "Database error", details: error.message });
  }
};


////////////

export const createCommentController = async (req, reply) => {
  const db = req.server.mysql;

  try {
    // 1. Извлекаем данные
    const text = req.body.text?.value;
    const commentPost = req.body.commentPost?.value;  // ID поста
    const userComment = req.user.id; // Берем ID из токена

    // 2. Валидация
    if (!text) return reply.code(400).send({ message: 'Комментарий не может быть пустым' });
    if (!commentPost) return reply.code(400).send({ message: 'ID поста обязателен' });
    if (!userComment) return reply.code(400).send({ message: 'ID пользователя обязателен' });

    // 3. Проверка существования поста
    const [postExists] = await db.query("SELECT id FROM posts WHERE id = ?", [commentPost]);
    if (postExists.length === 0) {
      return reply.code(404).send({ message: 'Пост не найден' });
    }

    // 4. Генерируем ID (24 символа)
    const commentId = crypto.randomBytes(12).toString('hex');

    // 5. Вставляем данные (Используем имена колонок из твоей таблицы!)
    await db.query(
      "INSERT INTO comments (id, text, userComment, commentPost) VALUES (?, ?, ?, ?)",
      [commentId, text, userComment, commentPost]
    );

    // 6. Получаем коммент обратно вместе с именем автора для фронтенда
    const [newCommentRows] = await db.query(`
      SELECT c.*, u.name as userName 
      FROM comments c 
      JOIN users u ON c.userComment = u.id 
      WHERE c.id = ?
    `, [commentId]);

    return reply.code(201).send({ 
      success: true,
      message: 'Комментарий успешно добавлен', 
      newComment: newCommentRows[0] 
    });

  } catch (err) {
    req.log.error(err); 
    return reply.code(500).send({ 
      success: false,
      error: "Internal Server Error",
      details: err.message 
    });
  }
};


//deleteCommentaryController

export const deleteCommentaryController = async (req, reply) => {

  const db = req.server.mysql;

  try {
    // 1. Preluăm id-ul din parametri (URL)
    const { id } = req.params;

    if (!id) {
      return reply.code(400).send({
        success: false,
        message: "Invalid comment ID."
      });
    }

    // 2. Ștergem comentariul din MariaDB folosind ID-ul primit
    const [result] = await db.query(
      "DELETE FROM comments WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return reply.code(404).send({
        success: false,
        message: "Comment not found."
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Successfully deleted the comment."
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


export const likePostController = async (req, reply) => {
  const db = req.server.mysql;

  try {
    // CORECTAT: Extragem 'id' (așa cum e definit în rută) și îl redenumim în 'postId'
    const { id: postId } = req.params;
    
    // CORECTAT: Adăugat optional chaining (?.) pentru a preveni crash-ul dacă req.body.user lipsește
    const userId = req.body?.user?.id?.value || req.body?.user?.id || req.body?.user;

    console.log("Post ID primit:", postId);
    console.log("User ID primit:", userId);

    if (!userId) {
      return reply.code(400).send({ error: "User ID is required." });
    }
    if (!postId) {
      return reply.code(400).send({ error: "Post ID is required." });
    }

    // 2. Verificăm mai întâi dacă postarea există
    const [posts] = await db.query("SELECT id FROM posts WHERE id = ?", [postId]);
    if (posts.length === 0) {
      return reply.code(404).send({ error: "Post not found" });
    }

    // 3. Verificăm dacă utilizatorul a dat deja like
    const [likes] = await db.query(
      "SELECT * FROM post_likes WHERE post_id = ? AND user_id = ?",
      [postId, userId]
    );

    let message = "";
    
    if (likes.length > 0) {
      await db.query(
        "DELETE FROM post_likes WHERE post_id = ? AND user_id = ?",
        [postId, userId]
      );
      message = "Unliked";
    } else {
      await db.query(
        "INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)",
        [postId, userId]
      );
      message = "Liked";
    }

    // 4. Extragem numărul actualizat de like-uri
    const [rows] = await db.query(
      "SELECT COUNT(*) as likesCount FROM post_likes WHERE post_id = ?",
      [postId]
    );
    const likesCount = rows[0]?.likesCount || 0;

    return reply.code(200).send({ 
      success: true,
      message: message, 
      likesCount: likesCount,
      isLiked: likes.length > 0 ? 0 : 1
    });

  } catch (err) {
    console.error("Like Error:", err);
    return reply.code(500).send({ error: err.message });
  }
};



// product list base on page
/*


// similar products
export const realtedPostController = async (req, res) => {
  try {
    const { pid, cid } = req.params;
    const posts = await postModel
      .find({
        category: cid,
        _id: { $ne: pid },
      })
      .select("-photo")
      .limit(3)
      .populate("category");
    res.status(200).send({
      success: true,
      posts,
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({
      success: false,
      message: "error while geting related product",
      error,
    });
  }
};



<<<<<<< HEAD


=======
export const getpostCommentaryController = async (req, res) => {
  try {
    const postId = req.params.id;
    // Получаем из запроса, сколько пропустить (по дефолту 0)
    const skip = parseInt(req.query.skip) || 0; 
    const limit = 5; // Жестко по 5, как ты хотел

    const comments = await commentModel
      .find({ commentPost: postId })
      .populate('userComment', 'name avatar email')
      .sort({ createdAt: -1 }) // Обычно новые сверху, добавь если нужно
      .skip(skip)   // Пропускаем те, что уже есть
      .limit(limit); // Берем следующие 5

    const totalComments = await commentModel.countDocuments({ commentPost: postId });

    res.status(200).send({
      success: true,
      comments,
      totalComments,
      count: comments.length // чтобы фронту было легче проверять
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({
      message: "Error in fetching comments",
      error,
      success: false,
    });
  }
};
export const deleteCommentaryController = async (req, reply) => {
  const { id } = req.params;
  const userId = req.user._id; // Теперь это безопасно доступно благодаря verifyJWT


  const comment = await commentModel.findById(id);
  
  if (!comment) return reply.code(404).send({ message: "Не найдено" });

  // Проверка владельца или админа (role === 1)
  if (comment.userComment.toString() !== userId.toString() && req.user.role !== 1) {
    return reply.code(403).send({ message: "Нет доступа" });
  }

  await commentModel.findByIdAndDelete(id);
  return { success: true };
};


// const userId = req.user._id;

export const deleteCommentaryControllerr = async (req, reply) => {
  try {
    // Извлекаем id из параметров (например, /api/comment/:id)
    const { id } = req.params; 

    // Для одного ID используем findByIdAndDelete
    const deletedComment = await commentModel.findByIdAndDelete(id);

    if (!deletedComment) {
      return reply.code(404).send({
        success: false,
        message: "Комментарий не найден."
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Комментарий успешно удален."
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Ошибка сервера при удалении."
    });
  }
};
>>>>>>> primu-in-lucru


*/