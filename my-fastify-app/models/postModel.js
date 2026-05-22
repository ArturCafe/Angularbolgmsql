export const createPostTable = async (connection) => {

  const sqlPost = `
    CREATE TABLE IF NOT EXISTS posts (
      id VARCHAR(36) PRIMARY KEY, 
      name VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      postedBy VARCHAR(36) NOT NULL, -- SCHIMBĂ DIN INT ÎN VARCHAR(36)
      category_id  VARCHAR(36) NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_post_user FOREIGN KEY (postedBy) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_post_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );
  `;

  // 2. Tabel nou pentru Media (Poze și Video)
  // Aici poți stoca oricâte fișiere pentru o singură postare
  const sqlMedia = `
    CREATE TABLE IF NOT EXISTS post_media (
      id INT AUTO_INCREMENT PRIMARY KEY,
      post_id  VARCHAR(36) NOT NULL,
      file_url VARCHAR(255) NOT NULL,
      file_type ENUM('photo', 'video') NOT NULL, 
      CONSTRAINT fk_media_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    );
  `;

  const sqlLikes = `
    CREATE TABLE IF NOT EXISTS post_likes (
      post_id  VARCHAR(36) NOT NULL,
      user_id  VARCHAR(36) NOT NULL,
      PRIMARY KEY (post_id, user_id),
      CONSTRAINT fk_like_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      CONSTRAINT fk_like_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  await connection.query(sqlPost);
  await connection.query(sqlMedia);
  await connection.query(sqlLikes);
  console.log("Tabelele posts, media și likes au fost create.");
};
