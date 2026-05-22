

////
export const createPostControllerSchema = {
  params: {
    type: 'object',
    properties: {} // если параметров в URL нет, можно оставить так или удалить секцию params
  },
 body: {
    type: 'object',
    required: ['name', 'postedBy'],
    properties: {
      // Каждое поле — это объект с ключом value
      name: { 
        type: 'object',
        properties: { value: { type: 'string' } }
      },
      postedBy: { 
        type: 'object',
        properties: { value: { type: 'string' } }
      },
      description: { 
        type: 'object',
        properties: { value: { type: 'string' } }
      },
      category: { 
        type: 'object',
        properties: { value: { type: 'string' } }
      },
      // Поле для файла (photo) обычно валидируют отдельно или пропускают
     
    }
  
  },
  response: {
    201: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        createdMedia: {
          type: 'object', // исправлено с oject на object
          additionalProperties: true // позволяет возвращать объект с любыми полями
        }
      }
    }
  }
};


// postsSchemas.js
export const likePostControllerSchema = {
  params: {
    type: 'object',
    required: ['postId'],
    properties: {
      postid: { type: 'string' }
    }
  },
  body: {
    type: 'object',
    required: ['userId'],
    properties: {
      userId: { type: 'string' }
    }
  },
  response: {
    201: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        likes: { 
          type: 'array', 
          items: { type: 'string' } // массив ID пользователей, поставивших лайк
        }
      }
    }
  }
};



/*
const schema = {
  response: {
    200: {
      type: 'object', // 1. Сначала говорим: корень - это объект {}
      properties: {
        totalPosts: { type: 'integer' }, // 2. Конкретизируем простое поле
        
        posts: {        // 3. Конкретизируем сложное поле
          type: 'array', // Говорим: это список []
          items: {       // А теперь описываем, что внутри списка
            type: 'object',
            properties: {
              name: { type: 'string' },
              description: { type: 'string' }
            }
          }
        }
      }
    }
  }
};


*/