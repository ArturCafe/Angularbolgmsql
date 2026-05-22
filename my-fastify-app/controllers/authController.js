
import { comparePassword , hashPassword } from "./../helpers/authHelper.js";
import JWT from "jsonwebtoken";
import 'dotenv/config';
import path from 'path';
import crypto from 'crypto';
//import fs from 'fs'; // Скорее всего, вам также понадобится fs для удаления старых файлов
import fs from 'fs/promises'; // ДОБАВЬТЕ ЭТО

const saveFile = async (fileObject, uploadDir) => {
  // Добавляем Date.now() перед оригинальным именем файла
  // fileObject.filename берется из аргумента функции
  const fileName = `${Date.now()}-${fileObject.filename}`;
  const filePath = path.join(uploadDir, fileName);

  // Создаем папку, если её нет
  await fs.mkdir(uploadDir, { recursive: true });

  // Получаем данные файла через буфер
  const buffer = await fileObject.toBuffer();

  // Записываем файл на диск
  await fs.writeFile(filePath, buffer);

  return fileName;
};

export const registerController = async (request, reply) => {
  const db = request.server.mysql; 

  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return reply.code(400).send({ message: "Email and Password are Required" });
    }

    // 1. Verificăm existența
    const [existingUsers] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (existingUsers.length > 0) {
      return reply.code(200).send({ success: false, message: "Already Registered" });
    }

    // 2. GENERĂM ID-UL AICI (pentru fiecare utilizator nou)
    const userId = crypto.randomBytes(12).toString('hex'); 
    
    const name = email.split('@')[0];
    const hashedPassword = await hashPassword(password);

    // 3. SALVARE CU ID MANUAL (Adăugăm 'id' în query)
    await db.query(
      "INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)",
      [userId, name, email, hashedPassword]
    );

    // 4. Creare Token (folosim noul userId generat de noi)
    const token = request.server.jwt.sign({
        id: userId,
        name: name,
        email: email
    });

    return reply.code(201).send({
      success: true,
      message: "User Register Successfully",
      token,
      user: { id: userId, name, email },
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({ success: false, error: error.message });
  }
};


export const loginController = async (request, reply) => {
  // Luăm conexiunea din server (cum am decorat-o în server.js)
  const db = request.server.mysql; 

  try {
    const { email, password } = request.body;

    // 1. Validare
    if (!email || !password) {
      return reply.code(400).send({
        success: false,
        message: "Email and password are required",
      });
    }

    // 2. Căutăm utilizatorul în MySQL
    // [rows] returnează un array cu rezultatele
    const [rows] = 
    await db.query("SELECT * FROM users WHERE email = ?", [email]);
    const user = rows[0]; // Luăm primul (și singurul) utilizator găsit

    if (!user) {
      return reply.code(404).send({
        success: false,
        message: "Email is not registered",
      });
    }

    // 3. Verificăm parola (comparePassword rămâne neschimbat)
    const match = await comparePassword(password, user.password);
    if (!match) {
      return reply.code(200).send({
        success: false,
        message: "Invalid Password",
      });
    }

    // 4. Generare Token (Folosim 'id' în loc de '_id')
    const token = JWT.sign(
      {
        id: user.id, // ID-ul tău Hex de 24 caractere
        name: user.name,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 5. Răspuns succes
    return reply.code(200).send({
      success: true,
      message: "Login successfully",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error(error);
    return reply.code(500).send({
      success: false,
      message: "Error in login",
      error: error.message,
    });
  }
};

export const getAllUsersController = async (req, reply) => {
  const db = req.server.mysql;

  try {
    const { currentPage = 1, limit = 10, userName } = req.query;

    // 1. Parametrii de paginare
    const pageSize = parseInt(limit, 10);
    const offset = (parseInt(currentPage, 10) - 1) * pageSize;

    // 2. Construim Query-ul dinamic pentru filtrare
    let whereClause = "WHERE 1=1"; // Truc SQL pentru a adăuga condiții ușor
    const queryParams = [];

    if (userName) {
      whereClause += " AND name LIKE ?";
      queryParams.push(`%${userName}%`); // 'i' din RegExp devine LIKE %...%
    }

    // 3. Obținem numărul total și utilizatorii (în paralel pentru viteză)
    const [
      [countResult], // Rezultatul count-ului
      [users]        // Rezultatul listei
    ] = await Promise.all([
      db.query(`SELECT COUNT(*) as total FROM users ${whereClause}`, queryParams),
      db.query(
        `SELECT id, name, email, role, createdAt FROM users 
         ${whereClause} 
         ORDER BY createdAt DESC 
         LIMIT ? OFFSET ?`,
        [...queryParams, pageSize, offset]
      )
    ]);

    const totalUsers = countResult.total;

    return reply.code(200).send({
      users,
      totalUsers,
      totalPages: Math.ceil(totalUsers / pageSize),
      currentPage: parseInt(currentPage, 10)
    });

  } catch (error) {
    req.log.error('Error fetching users:', error);
    return reply.code(500).send({ error: 'Internal server error' });
  }
};


export const deleteUsersController = async (req, reply) => {
  // AICI îl inițiezi local în funcție:
  const db = req.server.mysql; 

  try {
    const { id } = req.params;

    // AICI îl folosești pentru a trimite comenzi SQL:
    const [result] = await db.query("DELETE FROM users WHERE id = ?", [id]);

    return reply.send({ success: true, affected: result.affectedRows });
  } catch (error) {
    return reply.code(500).send(error.message);
  }
};


<<<<<<< HEAD
=======
export const updateUserController = async (req, reply) => {
  try {
    const  id  =  req.body.id?.value

>>>>>>> primu-in-lucru

// Folosim varianta asincronă pentru unlink

export const updateUserController = async (req, reply) => {
  const db = req.server.mysql; // Inițiem accesul la DB

  try {
    // În Fastify multipart, valorile sunt în .value
    const id = req.body.id?.value;

    if (!id) {
      return reply.code(400).send({ success: false, message: "ID is required" });
    }

    // 1. Căutăm profilul existent (SELECT)
    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);
    const existingProfile = rows[0];

    if (!existingProfile) {
      return reply.code(404).send({ success: false, message: "User not found" });
    }

    // 2. Pregătim datele (folosim valorile noi sau pe cele vechi)
    const name = req.body.name?.value || existingProfile.name;
    const email = req.body.email?.value || existingProfile.email;
    const phone = req.body.phone?.value || existingProfile.phone;
    const address = req.body.address?.value || existingProfile.address;
    let avatar = existingProfile.avatar;

    // 3. Lucrul cu Avatarul (dacă există fișier nou)
    if (req.body.avatar && req.body.avatar.file) {
      const currentUploadDir = path.join(process.cwd(), "uploads/avatar");

      // Salvezi noul fișier (presupunem că funcția saveFile e definită)
      const fileName = await saveFile(req.body.avatar, currentUploadDir);
      avatar = fileName;

      // Ștergem fișierul vechi de pe disc
      if (existingProfile.avatar && existingProfile.avatar !== 'undefined') {
        const oldPath = path.join(currentUploadDir, existingProfile.avatar);
        try {
          await fs.unlink(oldPath);
        } catch (err) {
          console.error("Fișierul vechi nu a fost găsit, trecem peste ștergere");
        }
      }
    }

    // 4. Salvarea în MariaDB (UPDATE)
    await db.query(
      `UPDATE users 
       SET name = ?, email = ?, phone = ?, address = ?, avatar = ? 
       WHERE id = ?`,
      [name, email, phone, address, avatar, id]
    );

    // 5. Returnăm profilul actualizat
    return reply.send({ 
      success: true, 
      user: { id, name, email, phone, address, avatar } 
    });

  } catch (error) {
    console.error("Update Error:", error);
    return reply.code(500).send({ success: false, error: error.message });
  }
};
