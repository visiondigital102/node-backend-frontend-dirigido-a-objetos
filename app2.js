// --- INTERFAZ ORIENTADA A OBJETOS ---
class AppUsuarios {
    constructor(apiUrl) {
        this.apiUrl = apiUrl;
        this.tabla = document.getElementById('tablaUsuarios');
        this.formulario = document.getElementById('formUsuario');
    }

    // Método para consultar y renderizar (GET)
    async cargar() {
        this.tabla.innerHTML = '';
        try {
            const res = await fetch(this.apiUrl);
            const usuarios = await res.json();
            
            usuarios.forEach(u => {
                this.tabla.innerHTML += `
                    <tr>
                        <td>${u.id}</td>
                        <td><strong>${u.nombre}</strong><br><small>${u.fechaN}</small></td>
                        <td>${u.ciudad}, ${u.pais}</td>
                        <td>
                            <button class="btn btn-sm btn-warning" onclick="apiHTML.prepararEditar(${JSON.stringify(u).replace(/"/g, '&quot;')})">Editar</button>
                            <button class="btn btn-sm btn-danger" onclick="apiHTML.eliminar(${u.id})">Borrar</button>
                        </td>
                    </tr>
                `;
            });
        } catch (error) {
            console.error("Error POO al cargar:", error);
        }
    }

    // Método para borrar (DELETE)
    async eliminar(id) {
        if (confirm('¿Seguro que deseas eliminar este usuario?')) {
            await fetch(`${this.apiUrl}/${id}`, { method: 'DELETE' });
            this.cargar();
        }
    }

    // Método para rellenar formulario al editar
    prepararEditar(u) {
        document.getElementById('idUsuario').value = u.id;
        document.getElementById('nombre').value = u.nombre;
        document.getElementById('fechaN').value = u.fechaN;
        document.getElementById('pais').value = u.pais;
        document.getElementById('departamento').value = u.departamento;
        document.getElementById('ciudad').value = u.ciudad;
        document.getElementById('btnCancelar').classList.remove('d-none');
    }
}

// Instanciamos el objeto global que maneja el Frontend
const apiHTML = new AppUsuarios('http://localhost:1980/usuarios');

// Escuchador del formulario adaptado al objeto
apiHTML.formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('idUsuario').value;
    const datos = {
        nombre: document.getElementById('nombre').value,
        fechaN: document.getElementById('fechaN').value,
        pais: document.getElementById('pais').value,
        departamento: document.getElementById('departamento').value,
        ciudad: document.getElementById('ciudad').value
    };

    let url = apiHTML.apiUrl;
    let metodo = 'POST';
    if (id) {
        url = `${apiHTML.apiUrl}/${id}`;
        metodo = 'PUT';
    }

    await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    });

    apiHTML.formulario.reset();
    document.getElementById('idUsuario').value = '';
    document.getElementById('btnCancelar').classList.add('d-none');
    apiHTML.cargar();
});

// Arrancamos la aplicación llamando al método del objeto
apiHTML.cargar();