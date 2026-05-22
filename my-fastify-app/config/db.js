import mysql from 'mysql2/promise';

import { createUserTable } from '../models/userModel.js';
import { createCategoryTable } from '../models/categoryModel.js'; // 1. Importi categoria
import { createPostTable } from '../models/postModel.js';
import { createCommentTable } from '../models/commentModel.js';



const connectDB = async () => {
  try {
    // 1. Te conectezi la server (fără a specifica 'database')
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root', // sau utilizatorul tău
      password: '99', // parola ta
    });

    // 2. Rulezi comanda de creare a bazei de date dacă nu există
    await connection.query(`CREATE DATABASE IF NOT EXISTS ang;`);
    
    // 3. Selectezi baza de date nou creată pentru a o folosi
    await connection.query(`USE ang;`);

    console.log(`Baza de date "ang" este gata de folosire pe MariaDB.`);
    
    // Executăm crearea tabelelor în ordine
  
await createUserTable(connection);
await createCategoryTable(connection); // 2. Creezi categoria după user
await createPostTable(connection);     // 3. Acum postarea poate folosi categoria
await createCommentTable(connection);



    return connection;
  } catch (error) {
    console.error(`Eroare: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
