/**
 * A plugin that provide encapsulated routes
 * @param {FastifyInstance} fastify encapsulated fastify instance
 * @param {Object} options plugin options, refer to https://fastify.dev/docs/latest/Reference/Plugins/#plugin-options
 */
import {
  registerController,
  loginController,
  getAllUsersController,
  deleteUsersController,
   updateUserController
} from "../controllers/authController.js";
import { verifyJWT, verifyAdmin } from '../helpers/jwt.js'; // Импортируй свои проверки
import multipart from '@fastify/multipart';


// Но для начала перепишем саму структуру роутера
export default async function authRoutes(fastify, options) {

  await fastify.register(multipart, {
  attachFieldsToBody: true, 
  limits: {
    files: 5,
   fileSize: 500000000
  }
});

  // REGISTER || METHOD POST
  // Fastify автоматически передает (request, reply) в контроллер
  fastify.post("/register", registerController);

  fastify.post("/login", loginController);

  fastify.get("/get-users",
    { preHandler: [verifyJWT, verifyAdmin] }, 
     getAllUsersController);

  fastify.delete("/delete-user/:id",
    { preHandler: [verifyJWT, verifyAdmin] }, 
     deleteUsersController
  )   
  //update-profile
fastify.put("/update-profile",
   { preHandler: [verifyJWT, verifyAdmin] }, 
     updateUserController
  )   

}

<<<<<<< HEAD


=======
>>>>>>> primu-in-lucru
