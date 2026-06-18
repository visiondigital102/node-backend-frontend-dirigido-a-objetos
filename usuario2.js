const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 1980;

app.use(express.json());
app.use(cors());

// --- AQUÍ COMIENZA EL PARADIGMA ORIENTADO A OBJETOS (BACKEND) ------
class GestorUsuarios {
    constructor(nombreArchivo) {
        this.rutaArchivo = path.resolve(nombreArchivo);
    }

    // Método encapsulado para leer la base de datos
    async leer() {
        try {
            const data = await fs.readFile(this.rutaArchivo, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    }

    // Método encapsulado para guardar en la base de datos
    async guardar(usuarios) {
        await fs.writeFile(this.rutaArchivo, JSON.stringify(usuarios, null, 2), 'utf-8');
    }
}

// Creamos la instancia del objeto de base de datos
const baseDatos = new GestorUsuarios('dato.json');
// --- AQUÍ TERMINA EL ESTÁNDAR POO ---

// --- RUTAS DEL SERVIDOR ---
// 1. GET - Obtener usuarios
// Ahora tus rutas llaman a los métodos del objeto "baseDatos"
app.get('/usuarios', async (req, res) => {
    const usuarios = await baseDatos.leer(); // Uso del objeto
    res.json(usuarios);
});
// 2. POST - Crear usuario
app.post('/usuarios', async (req, res) => {
    const usuarios = await baseDatos.leer();
    const nuevoUsuario = req.body;
    
    nuevoUsuario.id = usuarios.length > 0 ? Math.max(...usuarios.map(u => u.id)) + 1 : 1;
    usuarios.push(nuevoUsuario);
    
    await baseDatos.guardar(usuarios); // Uso del objeto
    res.status(201).json({ message: 'Usuario creado exitosamente', usuario: nuevoUsuario });
});

// 3. PUT - Actualizar usuario completo
app.put('/usuarios/:id', async (req, res) => {
    const { nombre, fechaN, pais, departamento, ciudad } = req.body;
    const idBuscado = req.params.id;

    if (!nombre || !fechaN || !pais) {
        return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    const usuarios = await baseDatos.leer();
    const indice = usuarios.findIndex(u => u.id == idBuscado);

    if (indice === -1) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    usuarios[indice] = { id: usuarios[indice].id, nombre, fechaN, pais, departamento, ciudad };
    await baseDatos.guardar(usuarios);

    res.json({ message: 'Usuario actualizado exitosamente', usuario: usuarios[indice] });
});

// 4. PATCH - Actualizar parcialmente
app.patch('/usuarios/:id', async (req, res) => {
    const idBuscado = req.params.id;
    const { nombre, fechaN, pais, departamento, ciudad } = req.body;

    const usuarios = await baseDatos.leer();
    const indice = usuarios.findIndex(u => u.id == idBuscado);

    if (indice === -1) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    if (nombre) usuarios[indice].nombre = nombre;
    if (fechaN) usuarios[indice].fechaN = fechaN;
    if (pais) usuarios[indice].pais = pais;
    if (departamento) usuarios[indice].departamento = departamento;
    if (ciudad) usuarios[indice].ciudad = ciudad;

    await baseDatos.guardar(usuarios);
    res.json({ message: 'Usuario actualizado parcialmente', usuario: usuarios[indice] });
});

// 5. DELETE - Eliminar usuario
app.delete('/usuarios/:id', async (req, res) => {
    try {
        const idBuscado = req.params.id;
        const usuarios = await baseDatos.leer();
        const indice = usuarios.findIndex(u => u.id == idBuscado);

        if (indice === -1) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        const usuarioEliminado = usuarios.splice(indice, 1);
        await baseDatos.guardar(usuarios);

        res.json({ message: 'Usuario eliminado exitosamente', usuario: usuarioEliminado });
    } catch (error) {
        res.status(500).json({ error: 'Error interno al eliminar' });
    }
});




// Asegúrate de que tus rutas PUT, PATCH y DELETE también usen "await baseDatos.leer()" y "guardar()"
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));