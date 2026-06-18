const API_URL = 'http://localhost:1980/usuarios';
const tabla = document.getElementById('tablaUsuarios');
const formulario = document.getElementById('formUsuario');

// 1. GET: Cargar y mostrar usuarios en la tabla de forma automática
async function cargarUsuarios() {
    tabla.innerHTML = '';
    try {
        const res = await fetch(API_URL);
        const usuarios = await res.json();
        
        usuarios.forEach(u => {
            tabla.innerHTML += `
                <tr>
                    <td>${u.id}</td>
                    <td><strong>${u.nombre}</strong><br><small>${u.fechaN}</small></td>
                    <td>${u.ciudad}, ${u.pais}</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="prepararEditar(${JSON.stringify(u).replace(/"/g, '&quot;')})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${u.id})">Borrar</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar usuarios:", error);
    }
}

// 2. POST / PUT: Guardar o actualizar datos desde el formulario
formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('idUsuario').value;
    
    const datos = {
        nombre: document.getElementById('nombre').value,
        fechaN: document.getElementById('fechaN').value,
        pais: document.getElementById('pais').value,
        departamento: document.getElementById('departamento').value,
        ciudad: document.getElementById('ciudad').value
    };

    let url = API_URL;
    let metodo = 'POST';

    // Si el ID oculto tiene valor, significa que estamos EDITANDO (PUT)
    if (id) {
        url = `${API_URL}/${id}`;
        metodo = 'PUT';
    }

    try {
        await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        formulario.reset();
        document.getElementById('idUsuario').value = '';
        document.getElementById('btnCancelar').classList.add('d-none');
        cargarUsuarios();
    } catch (error) {
        console.error("Error al guardar:", error);
    }
});

// 3. DELETE: Eliminar usuario de forma automática
async function eliminarUsuario(id) {
    if (confirm('¿Seguro que deseas eliminar este usuario?')) {
        try {
            await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            cargarUsuarios();
        } catch (error) {
            console.error("Error al eliminar:", error);
        }
    }
}

// Auxiliar: Pasar los datos de la fila de la tabla al formulario para editar
function prepararEditar(u) {
    document.getElementById('idUsuario').value = u.id;
    document.getElementById('nombre').value = u.nombre;
    document.getElementById('fechaN').value = u.fechaN;
    document.getElementById('pais').value = u.pais;
    document.getElementById('departamento').value = u.departamento;
    document.getElementById('ciudad').value = u.ciudad;
    document.getElementById('btnCancelar').classList.remove('d-none');
}

document.getElementById('btnCancelar').addEventListener('click', () => {
    formulario.reset();
    document.getElementById('idUsuario').value = '';
    document.getElementById('btnCancelar').classList.add('d-none');
});

// Arrancar cargando la lista al abrir la página por primera vez
cargarUsuarios();