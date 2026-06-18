const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 1980;
const FILE_PATH = path.resolve('dato.json');

app.use(express.json());
app.use(cors());


async function leerDatos() {
    try {
        const data = await fs.readFile(FILE_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

async function guardarDatos(datos) {
    await fs.writeFile(FILE_PATH, JSON.stringify(datos, null, 2), 'utf-8');
}


app.get('/usuarios', async (req, res) => {
    const usuarios = await leerDatos();
    res.json(usuarios);
});


app.get('/usuarios/:id', async (req, res) => {
    const usuarios = await leerDatos();
    const usuario = usuarios.find(u => u.id == req.params.id);
    
    if (!usuario) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(usuario);
});


app.post('/usuarios', async (req, res) => {
    const { nombre, fechaN, pais, departamento, ciudad  } = req.body;
    
    // Validación básica
    if (!nombre || !fechaN || !pais ||!departamento ||!ciudad) {
        return res.status(400).json({ error: '' });
    }
    
    const usuarios = await leerDatos();
    
    // Generar nuevo ID
    const nuevoId = usuarios.length > 0 ? Math.max(...usuarios.map(u => u.id)) + 1 : 1;
    
    // Crear nuevo usuario
    const nuevoUsuario = {
        id: nuevoId,
        nombre,
        fechaN,
         pais,
          departamento,
           ciudad 
    };
    
    usuarios.push(nuevoUsuario);
    await guardarDatos(usuarios);
    
    res.status(201).json({
        message: 'Usuario creado exitosamente',
        usuario: nuevoUsuario
    });
});


app.put('/usuarios/:id', async (req, res) => {
    const { nombre, fechaN, pais, departamento, ciudad  } = req.body;
    const id = parseInt(req.params.id);

    if (!nombre || !fechaN || !pais ||!departamento ||!ciudad) {
        return res.status(400).json({ error: 'Nombre, fecha de nacimiento, pais, departamento, ciudad son requeridos' });
    }
    
    const usuarios = await leerDatos();
    const indice = usuarios.findIndex(u => u.id === id);
    
    if (indice === -1) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    usuarios[indice] = {
        id,
         nombre,
          fechaN,
           pais,
            departamento,
             ciudad 
    };
    
    await guardarDatos(usuarios);
    
    res.json({
        message: 'Usuario actualizado exitosamente',
        usuario: usuarios[indice]
    });
});


app.patch('/usuarios/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { nombre, fechaN, pais, departamento, ciudad } = req.body;

    const usuarios = await leerDatos();
    const indice = usuarios.findIndex(u => u.id === id);

    if (indice === -1) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Actualizar solo los campos proporcionados
    if (nombre) usuarios[indice].nombre = nombre;
    if (fechaN) usuarios[indice].fechaN = fechaN;
    if (pais) usuarios[indice].pais = pais;
    if (departamento) usuarios[indice].departamento = departamento;
    if (ciudad) usuarios[indice].ciudad = ciudad;

    await guardarDatos(usuarios);

    res.json({
        message: 'Usuario actualizado parcialmente',
        usuario: usuarios[indice]
    });
});

app.delete('/usuarios/:id', async (req, res) => {
    try {
        const idBuscado = req.params.id;
        const usuarios = await leerDatos();
        
        // Buscamos con doble igual (==) para que no importe si es texto o número
        const indice = usuarios.findIndex(u => u.id == idBuscado);

        if (indice === -1) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        // Eliminamos el usuario del arreglo
        const usuarioEliminado = usuarios.splice(indice, 1);
        
        // Guardamos los datos actualizados
        await guardarDatos(usuarios);

        return res.json({
            message: 'Usuario eliminado exitosamente',
            usuario: usuarioEliminado[0]
        });
    } catch (error) {
        return res.status(500).json({ error: 'Error interno al eliminar' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});