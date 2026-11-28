# 📅 Sistema de Citas

Sistema web para la administración de citas, desarrollado con **Django REST Framework y React**. Permite organizar horarios.

## ✨ Características principales

- 📆 Visualización de agenda por días y horarios.
- 📝 Registro de nuevas citas.
- ✏️ Modificación y eliminación de citas.
- 📄 Exportación de agenda a PDF y Excel.
- 📱 Interfaz responsive, adaptable a dispositivos móviles.
- 
## 🛠️ Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| Python | Lenguaje del backend |
| Django | Framework backend |
| Django REST Framework | Desarrollo de API REST |
| React | Desarrollo del frontend |
| Vite | Entorno de desarrollo frontend |
| HTML5 / CSS3 | Estructura y estilos |

## 📁 Estructura del proyecto

```text
sistema-citas/
│
├── backend/
│   ├── config/
│   ├── citas/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── public/
│   └── package.json
│
└── README.md
```

## ⚙️ Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/Dev-Milagros/sistema-de-citas.git

cd AgendaCitas
```

### 2. Configurar el backend

Ingresar a la carpeta backend:

```bash
cd backend
```

Crear un entorno virtual:

```bash
python -m venv .venv
```

Activar el entorno virtual:

**Windows:**

```bash
.venv\Scripts\activate
```

Ejecutar las migraciones, pero antes instala las dependencias:

```bash
python manage.py migrate
```

Iniciar el servidor Django:

```bash
python manage.py runserver
```

Backend disponible en:

`http://127.0.0.1:8000/`

### 3. Configurar el frontend

Abrir una nueva terminal e ingresar a la carpeta frontend:

```bash
cd frontend
```

Instalar las dependencias:

```bash
npm install
```

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

Frontend disponible en:

`http://localhost:5173/`

## 🔑 Variables de entorno

Configurar las variables necesarias en el archivo `.env` del backend, de acuerdo con la configuración del proyecto.

No subir credenciales, contraseñas ni archivos privados de Google a GitHub.


## 🚀 Objetivo del proyecto

Desarrollar una herramienta de gestión de citas que permita organizar horarios, facilita manejar el orden 

Software Developer | Python | Django | React

[GitHub](https://github.com/Dev-Milagros)

