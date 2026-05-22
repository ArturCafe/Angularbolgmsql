/**
 * A plugin that provide encapsulated routes
 * @param {FastifyInstance} fastify encapsulated fastify instance
 * @param {Object} options plugin options, refer to https://fastify.dev/docs/latest/Reference/Plugins/#plugin-options
 */


import {
  createVideoController,
  createPhotoController,
  deletePostsController,
  updatePostController
}  from "../controllers/adminPostsController.js"

import {
  getPostsController,
  getPostsCategoryController,
  getPostIdController,
  createCommentController,
  likePostController,
<<<<<<< HEAD
  getCommentaryController,
  deleteCommentaryController

=======
  getpostCommentaryController,
 deleteCommentaryController
>>>>>>> primu-in-lucru
} from "../controllers/postController.js"
import { verifyJWT, verifyAdmin } from '../helpers/jwt.js'; // Импортируй свои проверки
import multipart from '@fastify/multipart';
import { likePostControllerSchema, createPostControllerSchema } from "../schemas/postSchema.js";


export default async function postsRoutes(fastify, options) {

await fastify.register(multipart, {
  attachFieldsToBody: true, 
  limits: {
    files: 5,
   fileSize: 500000000
  }
});




 //const { name, postedBy, description, category } = req.body;

fastify.post(
  "/create-photopost", 
  { preHandler: [verifyJWT, verifyAdmin],
     schema: createPostControllerSchema 
   }, 
  createPhotoController
)



fastify.post("/create-videopost",
  { preHandler: [verifyJWT, verifyAdmin],
    schema: createPostControllerSchema 
   }, 
createVideoController 
  );


fastify.delete("/delete-posts",
  {preHandler: [verifyJWT, verifyAdmin] },
  deletePostsController)



fastify.get("/get-posts",  getPostsController);


<<<<<<< HEAD
///v1/posts/getcategory-posts/${categoryId}?page=${page}&limit=${limit}`
=======
>>>>>>> primu-in-lucru
fastify.get("/getcategory-posts/:id", getPostsCategoryController);



fastify.get("/get-post/:id",  getPostIdController);

<<<<<<< HEAD

///v1/posts/update-post
=======
>>>>>>> primu-in-lucru
fastify.put("/update-post/:id", updatePostController);


/////////////////////////////////////////////////
fastify.put("/create-comment",
  { preHandler: [verifyJWT] }, 
  createCommentController
);

<<<<<<< HEAD

//api/v1/posts/like-post/id
=======
>>>>>>> primu-in-lucru
fastify.put(
  "/like-post/:id",
    { preHandler: [verifyJWT],
    // schema: likePostControllerSchema 
     }, 
  likePostController
);

fastify.delete("/delete-comments/:id", 
    { preHandler: [verifyJWT],},
  deleteCommentaryController);

<<<<<<< HEAD
fastify.get("/get-comments/:id", getCommentaryController);
=======
fastify.get("/comments/:id", getpostCommentaryController);
>>>>>>> primu-in-lucru


//deleteCommentaryController
fastify.delete("/delete-comments/:id",
  {preHandler: [verifyJWT ] },
 
  deleteCommentaryController

)}
