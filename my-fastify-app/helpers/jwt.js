import 'dotenv/config';
import crypto from 'crypto';
import 'dotenv/config';

// jwt.js
export const verifyJWT = async (request, reply) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    // ASTA îți va spune de ce e invalid: "jwt malformed", "invalid signature" sau "jwt expired"
    console.error("MOTIVUL EȘUĂRII:", err.message); 
    return reply.code(401).send({ error: 'Token lipsa sau invalid' });
  }
};



// middleware/jwt.js

export const verifyAdmin = async (request, reply) => {
  // Проверяем, совпадает ли email из токена с тем, что прописан в конфиге сервера
  const isAdmin = request.user.email === process.env.ADMIN_SECRET_KEY;


  if (!isAdmin) {
    console.log(`Попытка доступа отклонена для: ${request.user.email}`);
    return reply.code(403).send({ error: 'Доступ запрещен: Вы не являетесь владельцем сервера' });
  }
  
  // Если email совпал, пропускаем к контроллеру (например, к загрузке видео)
};



