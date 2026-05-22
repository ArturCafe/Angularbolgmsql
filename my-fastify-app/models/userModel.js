
export const createUserTable = async (connection) => {
  const sql = `
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(36) PRIMARY KEY, -- ID complex,
      name VARCHAR(255) DEFAULT 'user',
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(20) DEFAULT '00000000',
      address TEXT,
      avatar VARCHAR(255) DEFAULT 'undefined',
      role VARCHAR(20) DEFAULT 'user',
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `;
  await connection.query(sql);
};
