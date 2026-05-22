import Fastify from 'fastify';
import cors from '@fastify/cors';


import connectDB from './config/db.js';
import authRoutes from  './routes/authRoute.js'
import postRoutes from './routes/postsRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js'
import 'dotenv/config';
// В основном файле сервера (app.js / server.js)
import fastifyStatic from '@fastify/static';
import fs from "fs";
import path from "path";
import fastifyJwt from '@fastify/jwt';


const fastify = Fastify({ logger: true });
// Înregistrează-l înainte de rute
await fastify.register(cors, { 
   allowedHeaders: ["Content-Type", "Authorization"],
  origin: "http://localhost:4200", // Portul tău de Angular
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
});



fastify.register(fastifyJwt, {
  secret: process.env.JWT_SECRET //|| 'cheie-temporara-local'
});

const db = await connectDB(); 
 //connectDB()
fastify.decorate('mysql', db); 


if (!fs.existsSync('./uploads')) {
    fs.mkdirSync('./uploads');
}

// Добавь это ПЕРЕД твоими роутами

    
fastify.register(fastifyStatic, {
  root: path.join(process.cwd(), 'uploads'),
  prefix: '/uploads/', 
  
});



// 2. Обычный роут
fastify.get('/', async (request, reply) => {
  return { status: 'Fastify is running simple!' };
});



fastify.register(authRoutes, { prefix: "/api/v1/auth" });
fastify.register(postRoutes, { prefix: "/api/v1/posts" });
fastify.register(categoryRoutes, {prefix: "/api/v1/category" });




// 4. Запуск
const start = async () => {
  try {
    await fastify.listen({ port: 8080 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
