/* ==========================================================
   CINEFLIX - LÓGICA DE LA APLICACIÓN (localStorage, sin backend)
   ========================================================== */

// Llaves que usamos en localStorage
const KEY_USUARIOS = "cineflix_usuarios";
const KEY_PELICULAS = "cineflix_peliculas";
const KEY_SESION = "cineflix_sesion";

// Guardamos aquí el id de la película que se está editando.
// Si es null, el modal está en modo "agregar".
let peliculaEditandoId = null;

/* ---------- 1) DATOS INICIALES ---------- */
function inicializarDatos() {
    // Usuarios de prueba: solo administrador y vendedor.
    // Los clientes se crean únicamente desde el formulario de registro.
    if (!localStorage.getItem(KEY_USUARIOS)) {
        const usuariosIniciales = [
            { nombre: "Administrador", usuario: "admin", password: "admin123", rol: "administrador" },
            { nombre: "Vendedor", usuario: "vendedor", password: "vendedor123", rol: "vendedor" }
        ];
        localStorage.setItem(KEY_USUARIOS, JSON.stringify(usuariosIniciales));
    }

    // Películas de ejemplo, para que el slider y el grid no estén vacíos.
    if (!localStorage.getItem(KEY_PELICULAS)) {
        const peliculasIniciales = [
            { id: 1, titulo: "El Viaje Estelar", genero: "Ciencia Ficción", director: "Laura Gómez", anio: 2023, calificacion: 8.5, descripcion: "Una tripulación explora los confines del universo en busca de un nuevo hogar.", imagen: "https://picsum.photos/seed/estelar/400/600" },
            { id: 2, titulo: "Risas en la Ciudad", genero: "Comedia", director: "Marco Pérez", anio: 2021, calificacion: 7.2, descripcion: "Un grupo de amigos vive enredos hilarantes durante un fin de semana.", imagen: "https://picsum.photos/seed/risas/400/600" },
            { id: 3, titulo: "Sombras del Pasado", genero: "Terror", director: "Ana Torres", anio: 2022, calificacion: 6.8, descripcion: "Una familia se muda a una casa antigua donde despiertan secretos.", imagen: "https://picsum.photos/seed/sombras/400/600" },
            { id: 4, titulo: "Corazón de Acero", genero: "Acción", director: "Diego Ramírez", anio: 2024, calificacion: 9.0, descripcion: "Un exagente vuelve a la acción para proteger a su familia.", imagen: "https://picsum.photos/seed/acero/400/600" },
            { id: 5, titulo: "Lágrimas de Otoño", genero: "Drama", director: "Sofía Herrera", anio: 2020, calificacion: 8.1, descripcion: "La historia de una mujer que reconstruye su vida tras perderlo todo.", imagen: "https://picsum.photos/seed/otono/400/600" },
            { id: 6, titulo: "Expedición Salvaje", genero: "Aventura", director: "Carlos Núñez", anio: 2023, calificacion: 7.9, descripcion: "Un grupo de exploradores busca una ciudad perdida en la selva.", imagen: "https://picsum.photos/seed/salvaje/400/600" }
        ];
        localStorage.setItem(KEY_PELICULAS, JSON.stringify(peliculasIniciales));
    }
}

/* ---------- 2) FUNCIONES PARA LEER/GUARDAR EN LOCALSTORAGE ---------- */
function obtenerUsuarios() {
    return JSON.parse(localStorage.getItem(KEY_USUARIOS)) || [];
}

function guardarUsuarios(lista) {
    localStorage.setItem(KEY_USUARIOS, JSON.stringify(lista));
}

function obtenerPeliculas() {
    return JSON.parse(localStorage.getItem(KEY_PELICULAS)) || [];
}

function guardarPeliculas(lista) {
    localStorage.setItem(KEY_PELICULAS, JSON.stringify(lista));
}

function obtenerSesion() {
    return JSON.parse(localStorage.getItem(KEY_SESION));
}

function guardarSesion(usuario) {
    localStorage.setItem(KEY_SESION, JSON.stringify(usuario));
}

/* ---------- 3) LOGIN, REGISTRO Y SESIÓN ---------- */
function manejarLogin(evento) {
    evento.preventDefault();

    const usuarioIngresado = document.getElementById("inputUser").value.trim();
    const passwordIngresado = document.getElementById("inputPassword").value;

    const usuarios = obtenerUsuarios();
    const usuarioEncontrado = usuarios.find(function (u) {
        return u.usuario === usuarioIngresado && u.password === passwordIngresado;
    });

    if (!usuarioEncontrado) {
        alert("Usuario o contraseña incorrectos.");
        return;
    }

    guardarSesion(usuarioEncontrado);
    document.getElementById("formLogin").reset();
    mostrarSeccionPrincipal(usuarioEncontrado);
}

function manejarRegistro(evento) {
    evento.preventDefault();

    const nombre = document.getElementById("inputNombre").value.trim();
    const email = document.getElementById("inputEmail").value.trim();
    const usuario = document.getElementById("inputUserReg").value.trim();
    const password = document.getElementById("inputPasswordReg").value;
    const confirmPassword = document.getElementById("inputConfirmPassword").value;

    if (usuario.length < 4) {
        alert("El usuario debe tener al menos 4 caracteres.");
        return;
    }
    if (password.length < 6) {
        alert("La contraseña debe tener al menos 6 caracteres.");
        return;
    }
    if (password !== confirmPassword) {
        alert("Las contraseñas no coinciden.");
        return;
    }

    const usuarios = obtenerUsuarios();
    const usuarioYaExiste = usuarios.some(function (u) {
        return u.usuario === usuario;
    });
    if (usuarioYaExiste) {
        alert("Ese nombre de usuario ya existe. Elige otro.");
        return;
    }

    // Todo el que se registra por el formulario queda como "cliente".
    const nuevoUsuario = {
        nombre: nombre,
        email: email,
        usuario: usuario,
        password: password,
        rol: "cliente"
    };
    usuarios.push(nuevoUsuario);
    guardarUsuarios(usuarios);

    alert("Cuenta creada correctamente. Ahora puedes iniciar sesión.");
    document.getElementById("formRegistro").reset();

    // Volvemos a la pestaña de Login
    const tabLogin = new bootstrap.Tab(document.getElementById("login-tab"));
    tabLogin.show();
}

function cerrarSesion() {
    localStorage.removeItem(KEY_SESION);
    document.getElementById("mainContent").style.display = "none";
    document.getElementById("loginSection").style.display = "flex";

    document.getElementById("btnAgregar").style.display = "none";
    document.getElementById("btnLogout").style.display = "none";
    document.getElementById("btnLogin").style.display = "inline-block";
}

// Muestra la app principal según el usuario logueado y su rol
function mostrarSeccionPrincipal(usuario) {
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("mainContent").style.display = "block";

    document.getElementById("btnLogin").style.display = "none";
    document.getElementById("btnLogout").style.display = "inline-block";

    // Solo el administrador ve el botón de agregar película
    if (usuario.rol === "administrador") {
        document.getElementById("btnAgregar").style.display = "inline-block";
    } else {
        document.getElementById("btnAgregar").style.display = "none";
    }

    filtrarPeliculas();
}

/* ---------- 4) BUSCADOR + FILTRO (funcionan juntos) ---------- */
function filtrarPeliculas() {
    const texto = document.getElementById("inputBuscar").value.trim().toLowerCase();
    const generoSeleccionado = document.getElementById("selectGenero").value;

    let peliculas = obtenerPeliculas();

    // Filtro por texto: solo por inicio del título (búsqueda incremental)
    if (texto !== "") {
        peliculas = peliculas.filter(function (p) {
            return p.titulo.toLowerCase().startsWith(texto);
        });
    }

    // Filtro por género (select)
    if (generoSeleccionado !== "") {
        peliculas = peliculas.filter(function (p) {
            return p.genero === generoSeleccionado;
        });
    }

    renderizarGrid(peliculas);

    // El slider de "recientes" siempre muestra todas las películas guardadas,
    // no se ve afectado por la búsqueda/filtro.
    renderizarSlider(obtenerPeliculas());
}

/* ---------- 5) MOSTRAR PELÍCULAS EN PANTALLA (GRID Y SLIDER) ---------- */
function renderizarGrid(listaPeliculas) {
    const grid = document.getElementById("gridPeliculas");
    const sinResultados = document.getElementById("sinResultados");
    grid.innerHTML = "";

    if (listaPeliculas.length === 0) {
        sinResultados.style.display = "block";
        return;
    }
    sinResultados.style.display = "none";

    const sesion = obtenerSesion();
    const esAdmin = sesion && sesion.rol === "administrador";

    for (let i = 0; i < listaPeliculas.length; i++) {
        const pelicula = listaPeliculas[i];
        const col = document.createElement("div");
        col.className = "col-md-4 col-lg-3";
        col.innerHTML = crearTarjetaHTML(pelicula, esAdmin);
        grid.appendChild(col);
    }
}

function renderizarSlider(listaPeliculas) {
    const carrusel = document.getElementById("carouselMovies");
    carrusel.innerHTML = "";

    // Mostramos las últimas 8 películas agregadas (mayor id primero)
    const recientes = listaPeliculas.slice().sort(function (a, b) {
        return b.id - a.id;
    }).slice(0, 8);

    for (let i = 0; i < recientes.length; i++) {
        const pelicula = recientes[i];
        const tarjeta = document.createElement("div");
        tarjeta.className = "slider-movie-card";
        tarjeta.onclick = function () {
            verDetalles(pelicula.id);
        };
        tarjeta.innerHTML =
            '<img src="' + pelicula.imagen + '" alt="' + pelicula.titulo + '">' +
            '<div class="slider-movie-info">' +
            "<h6>" + pelicula.titulo + "</h6>" +
            '<small class="text-muted">' + pelicula.anio + "</small>" +
            "</div>";
        carrusel.appendChild(tarjeta);
    }
}

function crearTarjetaHTML(pelicula, esAdmin) {
    let botonesAdmin = "";
    if (esAdmin) {
        botonesAdmin =
            '<button class="btn btn-warning btn-sm" onclick="abrirModalEditar(' + pelicula.id + ')">' +
            '<i class="bi bi-pencil"></i> Editar</button>' +
            '<button class="btn btn-danger btn-sm" onclick="eliminarPelicula(' + pelicula.id + ')">' +
            '<i class="bi bi-trash"></i> Eliminar</button>';
    }

    return (
        '<div class="movie-card">' +
        '<img src="' + pelicula.imagen + '" alt="' + pelicula.titulo + '" class="movie-image">' +
        '<div class="movie-content">' +
        '<div class="movie-title">' + pelicula.titulo + "</div>" +
        '<span class="movie-genre">' + pelicula.genero + "</span>" +
        '<div class="movie-meta"><i class="bi bi-person"></i> ' + pelicula.director + "</div>" +
        '<div class="movie-meta"><i class="bi bi-calendar"></i> ' + pelicula.anio + "</div>" +
        '<div class="movie-rating"><i class="bi bi-star-fill"></i> ' + pelicula.calificacion + "</div>" +
        '<p class="movie-description">' + pelicula.descripcion + "</p>" +
        '<div class="movie-actions">' +
        '<button class="btn btn-info btn-sm" onclick="verDetalles(' + pelicula.id + ')">' +
        '<i class="bi bi-eye"></i> Detalles</button>' +
        botonesAdmin +
        "</div>" +
        "</div>" +
        "</div>"
    );
}

/* ---------- 6) VER DETALLES DE UNA PELÍCULA ---------- */
function verDetalles(id) {
    const peliculas = obtenerPeliculas();
    const pelicula = peliculas.find(function (p) {
        return p.id === id;
    });
    if (!pelicula) return;

    document.getElementById("detallesTitulo").textContent = pelicula.titulo;
    document.getElementById("detallesImagen").src = pelicula.imagen;
    document.getElementById("detallesImagen").alt = pelicula.titulo;
    document.getElementById("detallesGenero").textContent = pelicula.genero;
    document.getElementById("detallesDirector").textContent = pelicula.director;
    document.getElementById("detallesAno").textContent = pelicula.anio;
    document.getElementById("detallesCalificacion").textContent = pelicula.calificacion;
    document.getElementById("detallesDescripcion").textContent = pelicula.descripcion;

    const modal = new bootstrap.Modal(document.getElementById("modalDetalles"));
    modal.show();
}

/* ---------- 7) CRUD DE PELÍCULAS (solo administrador) ---------- */
function abrirModalAgregar() {
    peliculaEditandoId = null;
    document.getElementById("modalTitulo").textContent = "Agregar Película";
    document.getElementById("formPelicula").reset();
}

function abrirModalEditar(id) {
    const peliculas = obtenerPeliculas();
    const pelicula = peliculas.find(function (p) {
        return p.id === id;
    });
    if (!pelicula) return;

    peliculaEditandoId = id;
    document.getElementById("modalTitulo").textContent = "Editar Película";

    document.getElementById("inputTitulo").value = pelicula.titulo;
    document.getElementById("inputGenero").value = pelicula.genero;
    document.getElementById("inputDirector").value = pelicula.director;
    document.getElementById("inputAno").value = pelicula.anio;
    document.getElementById("inputCalificacion").value = pelicula.calificacion;
    document.getElementById("inputDescripcion").value = pelicula.descripcion;
    document.getElementById("inputImagen").value = pelicula.imagen; // también se puede cambiar

    const modal = new bootstrap.Modal(document.getElementById("modalPelicula"));
    modal.show();
}

function guardarPelicula() {
    const form = document.getElementById("formPelicula");
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const datosPelicula = {
        titulo: document.getElementById("inputTitulo").value.trim(),
        genero: document.getElementById("inputGenero").value,
        director: document.getElementById("inputDirector").value.trim(),
        anio: Number(document.getElementById("inputAno").value),
        calificacion: Number(document.getElementById("inputCalificacion").value),
        descripcion: document.getElementById("inputDescripcion").value.trim(),
        imagen: document.getElementById("inputImagen").value.trim()
    };

    const peliculas = obtenerPeliculas();

    if (peliculaEditandoId === null) {
        // AGREGAR: calculamos un id nuevo
        let nuevoId = 1;
        if (peliculas.length > 0) {
            const ids = peliculas.map(function (p) { return p.id; });
            nuevoId = Math.max.apply(null, ids) + 1;
        }
        datosPelicula.id = nuevoId;
        peliculas.push(datosPelicula);
    } else {
        // EDITAR: buscamos la película por id y la reemplazamos
        const indice = peliculas.findIndex(function (p) {
            return p.id === peliculaEditandoId;
        });
        if (indice !== -1) {
            datosPelicula.id = peliculaEditandoId;
            peliculas[indice] = datosPelicula;
        }
    }

    guardarPeliculas(peliculas);

    // Cerramos el modal y limpiamos el formulario
    const modalElement = document.getElementById("modalPelicula");
    const modal = bootstrap.Modal.getInstance(modalElement);
    modal.hide();
    form.reset();
    peliculaEditandoId = null;

    filtrarPeliculas();
}

function eliminarPelicula(id) {
    const confirmar = confirm("¿Seguro que deseas eliminar esta película?");
    if (!confirmar) return;

    let peliculas = obtenerPeliculas();
    peliculas = peliculas.filter(function (p) {
        return p.id !== id;
    });
    guardarPeliculas(peliculas);

    filtrarPeliculas();
}

/* ---------- 8) BOTONES DEL SLIDER ---------- */
function scrollSlider(direccion) {
    const carrusel = document.getElementById("carouselMovies");
    carrusel.scrollBy({ left: direccion * 300, behavior: "smooth" });
}

/* ---------- 9) INICIO: se ejecuta cuando carga la página ---------- */
document.addEventListener("DOMContentLoaded", function () {
    inicializarDatos();

    // Si ya había una sesión guardada, entramos directo
    const sesion = obtenerSesion();
    if (sesion) {
        mostrarSeccionPrincipal(sesion);
    }

    // Login y registro
    document.getElementById("formLogin").addEventListener("submit", manejarLogin);
    document.getElementById("formRegistro").addEventListener("submit", manejarRegistro);
    document.getElementById("linkLogin").addEventListener("click", function (e) {
        e.preventDefault();
        const tabLogin = new bootstrap.Tab(document.getElementById("login-tab"));
        tabLogin.show();
    });

    // Botones del navbar
    document.getElementById("btnLogout").addEventListener("click", cerrarSesion);
    document.getElementById("btnLogin").addEventListener("click", function () {
        document.getElementById("loginSection").scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("btnAgregar").addEventListener("click", abrirModalAgregar);

    // Buscador y filtro (se actualizan en tiempo real, sin recargar la página)
    document.getElementById("inputBuscar").addEventListener("input", filtrarPeliculas);
    document.getElementById("selectGenero").addEventListener("change", filtrarPeliculas);

    // Botón para guardar película (agregar o editar)
    document.getElementById("btnGuardarPelicula").addEventListener("click", guardarPelicula);
});