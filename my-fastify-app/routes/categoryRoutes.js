
import {
  categoryController,
  
  createCategoryController,
  deleteCategoryController,
  updateCategoryController,
} from "./../controllers/categoryController.js";
/**
 * A plugin that provide encapsulated routes
 * @param {FastifyInstance} fastify encapsulated fastify instance
 * @param {Object} options plugin options, refer to https://fastify.dev/docs/latest/Reference/Plugins/#plugin-options
 */


import { verifyJWT, verifyAdmin } from '../helpers/jwt.js'; // Импортируй свои проверки

// Но для начала перепишем саму структуру роутера
export default async function categoryRoutes(fastify, options) {
  
 


fastify.post(
  "/create-category",
 { preHandler: [verifyJWT, verifyAdmin] },
  createCategoryController
);



//update category
fastify.put(
  "/update-category/:id",
{ preHandler: [verifyJWT, verifyAdmin] },
  updateCategoryController
);

//getALl category
fastify.get("/get-category", categoryController);


//delete category
fastify.delete(
  "/delete-category/:id",
{ preHandler: [verifyJWT, verifyAdmin] },
  deleteCategoryController
);




}