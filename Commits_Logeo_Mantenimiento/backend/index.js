require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// ====================== MIDDLEWARE =======================
app.use(cors());
app.use(express.json());

// Inyecta db en req para controllers
app.use((req, res, next) => {
    req.db = db;
    next();
});

// Manejo de errores global
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// ====================== CONEXIÓN INICIAL =======================
db.getConnection()
    .then(connection => {
        console.log('✅ Conectado a MySQL - ParkingDB');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Error al conectar a MySQL:', err);
    });

// ====================== RUTAS =======================
// Rutas de autenticación (MVC)
app.use('/api/auth', require('./routes/autenticadorRoutes'));

// GET - Obtener todos los usuarios (para pruebas)
app.get('/api/usuarios', async (req, res) => {
    try {
        const query = 'SELECT id, username, nombreCompleto, rolId FROM Usuarios';
        const [results] = await db.query(query);
        res.json(results);
    } catch (err) {
        console.error('❌ Error al obtener usuarios:', err);
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
});

// POST - Login directo (por si no usas el router)
app.post('/api/login', async (req, res) => {
    try {
        const { usuario, contrasena } = req.body;

        if (!usuario || !contrasena) {
            return res.status(400).json({ error: 'Usuario y contraseña son obligatorios' });
        }

        const query = `
            SELECT u.id, u.username, u.password, u.nombreCompleto, u.rolId, r.nombreRol
            FROM Usuarios u
            JOIN Roles r ON u.rolId = r.id
            WHERE u.username = ?
        `;

        const [results] = await db.query(query, [usuario]);

        if (results.length === 0) {
            return res.status(401).json({ error: 'Usuario no encontrado' });
        }

        const user = results[0];

        if (user.password !== contrasena) {
            return res.status(401).json({ error: 'Contraseña incorrecta' });
        }

        res.json({
            message: 'Login exitoso',
            user: { 
                id: user.id, 
                username: user.username, 
                nombreCompleto: user.nombreCompleto,
                rolId: user.rolId,
                rol: user.nombreRol
            }
        });
    } catch (err) {
        console.error('❌ Error en login:', err);
        res.status(500).json({ error: 'Error en la base de datos' });
    }
});

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        message: 'API Login - Parking System',
        version: '1.0.0',
        endpoints: [
            'POST /api/login',
            'POST /api/auth/login',
            'GET /api/usuarios'
        ]
    });
});

// ====================== INICIAR SERVIDOR =======================
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
