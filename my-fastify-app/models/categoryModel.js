export const createCategoryTable = async (connection) => {
  const sql = `
    CREATE TABLE IF NOT EXISTS categories (
      id VARCHAR(36) PRIMARY KEY, -- ID complex,
      name VARCHAR(255) NOT NULL UNIQUE
    );
  `;
  
  try {
    await connection.query(sql);
    console.log("Tabelul 'categories' a fost verificat/creat.");
  } catch (error) {
    console.error("Eroare la crearea tabelului categories:", error.message);
  }
};
