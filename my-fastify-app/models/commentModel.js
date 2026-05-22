export const createCommentTable = async (connection) => {
  const sql = `
    CREATE TABLE IF NOT EXISTS comments (
      id VARCHAR(36) PRIMARY KEY, -- ID complex,
      commentPost VARCHAR(24) NOT NULL, -- Должно быть VARCHAR(24) как в posts.id
      userComment VARCHAR(24) NOT NULL, -- Должно быть VARCHAR(24) как в users.id
      text TEXT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      
      -- Relația cu tabelul Posts (dacă postarea e ștearsă, dispar și comentariile)
      CONSTRAINT fk_post_comment FOREIGN KEY (commentPost) 
        REFERENCES posts(id) ON DELETE CASCADE,
        
      -- Relația cu tabelul Users
      CONSTRAINT fk_user_comment FOREIGN KEY (userComment) 
        REFERENCES users(id) ON DELETE CASCADE
    );
  `;
  
  try {
    await connection.query(sql);
    console.log("Tabelul 'comments' a fost verificat/creat.");
  } catch (error) {
    console.error("Eroare la crearea tabelului comments:", error.message);
  }
};
