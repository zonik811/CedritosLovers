# 📦 Migración de Base de Datos - AltioraNovaterra

Carpeta con scripts completos para replicar la estructura de Appwrite del proyecto.

## ✅ Contenido Creado

✨ **18 scripts de colecciones** - Uno por cada tabla de la BD
✨ **README.md** - Documentación completa de uso
✨ **crear-todas-las-colecciones.js** - Script maestro para crear todo

## 🚀 Uso Rápido

### Opción 1: Crear todas las colecciones

```bash
# 1. Editar crear-todas-las-colecciones.js y configurar credenciales
# 2. Ejecutar:
node migracion_bd/crear-todas-las-colecciones.js
```

### Opción 2: Crear una colección específica

```bash
# 1. Editar el archivo .js de la colección deseada
# 2. Ejecutar:
node migracion_bd/vendors.js
```

## 📋 Colecciones Incluidas (18)

- **users_profiles** - Perfiles de usuario
- **categories** - Categorías principales  
- **subcategories** - Subcategorías
- **vendors** - Tiendas/emprendimientos
- **vendor_extended_info** - Info adicional vendors
- **vendor_requests** - Solicitudes de registro
- **reviews** - Reseñas y calificaciones
- **favorites** - Favoritos de usuarios
- **advertisements** - Anuncios publicitarios
- **news** - Noticias comunitarias
- **events** - Eventos
- **senior_activities** - Actividades adultos mayores
- **bus_routes** - Rutas de transporte
- **drivers** - Conductores
- **shared_rides** - Viajes compartidos
- **rentals** - Arriendos
- **classifieds** - Clasificados
- **jobs** - Ofertas de empleo

## ⚙️ Información Incluida en Cada Script

✅ **Atributos completos** - Tipo, tamaño, required, defaults
✅ **Índices** - Para optimización de queries
✅ **Permisos** - Read/write/update/delete por rol
✅ **Documentación** - Comentarios detallados al final

## 🔄 Regenerar Scripts

Si la estructura de la BD cambia, puedes regenerar todos los scripts:

```bash
node scripts/export-collections.js
```

Este comando conecta a Appwrite y exporta la estructura actual.

---

**Ver README.md completo para instrucciones detalladas**
