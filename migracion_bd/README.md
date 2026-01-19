# 📦 Scripts de Migración de Base de Datos - AltioraNovaterra

Esta carpeta contiene los scripts de migración para replicar la estructura completa de la base de datos de Appwrite del proyecto **AltioraNovaterra**.

## 📋 Contenido

Esta carpeta incluye **18 colecciones** con sus respectivos scripts de migración:

### 🏢 Colecciones Principales

1. **users_profiles.js** - Perfiles de usuarios (roles, información personal)
2. **categories.js** - Categorías principales de servicios
3. **subcategories.js** - Subcategorías vinculadas a categorías
4. **vendors.js** - Tiendas/emprendimientos registrados
5. **vendor_extended_info.js** - Información adicional de vendors
6. **vendor_requests.js** - Solicitudes de registro de nuevas tiendas

### ⭐ Funcionalidades

7. **reviews.js** - Reseñas y calificaciones de vendors
8. **favorites.js** - Favoritos guardados por usuarios
9. **advertisements.js** - Anuncios publicitarios

### 📰 Contenido y Eventos

10. **news.js** - Noticias de la comunidad
11. **events.js** - Eventos comunitarios
12. **senior_activities.js** - Actividades para adultos mayores

### 🚌 Transporte

13. **bus_routes.js** - Rutas de transporte público
14. **drivers.js** - Conductores registrados
15. **shared_rides.js** - Viajes compartidos

### 🏠 Clasificados

16. **rentals.js** - Arriendos de propiedades
17. **classifieds.js** - Avisos clasificados generales
18. **jobs.js** - Ofertas de empleo

## 🚀 Uso de los Scripts

### Método 1: Ejecutar una colección individual

Para crear una colección específica:

1. Abre el archivo de la colección que deseas crear (ej: `vendors.js`)
2. Reemplaza las siguientes variables en el script:
   ```javascript
   .setProject('TU_PROJECT_ID')     // Tu Project ID
   .setKey('TU_API_KEY')             // Tu API Key
   const DATABASE_ID = 'TU_DATABASE_ID'; // Tu Database ID
   ```
3. Ejecuta el script:
   ```bash
   node migracion_bd/vendors.js
   ```

### Método 2: Ejecutar todas las colecciones (Script Maestro)

Para crear todas las colecciones de una vez, usa el script maestro:

```bash
node migracion_bd/crear-todas-las-colecciones.js
```

**IMPORTANTE**: Antes de ejecutar, edita el archivo y reemplaza las credenciales:
- `TU_PROJECT_ID`
- `TU_API_KEY`
- `TU_DATABASE_ID`

## 📝 Estructura de cada Script

Cada script contiene:

### 1. Configuración
- Endpoint de Appwrite
- Project ID, API Key, Database ID
- Collection ID y nombre

### 2. Creación de Colección
- Permisos de lectura/escritura
- Document security
- Estado enabled/disabled

### 3. Atributos
Todos los campos de la colección con:
- Tipo de dato (string, integer, float, boolean, datetime, enum)
- Tamaño máximo
- Valores requeridos/opcionales
- Valores por defecto
- Arrays
- Relaciones

### 4. Índices
Índices para optimización de queries con:
- Nombre del índice
- Tipo (key, unique, fulltext)
- Campos indexados
- Orden (ASC/DESC)

### 5. Documentación
Comentarios al final del archivo con todos los detalles de la colección.

## ⚙️ Configuración de Appwrite

### Prerequisitos

1. Tener un proyecto de Appwrite creado
2. Tener un Database creado en el proyecto
3. Generar una API Key con permisos de:
   - `databases.write`
   - `collections.write`
   - `attributes.write`
   - `indexes.write`

### Obtener tus Credenciales

1. **Project ID**: 
   - Ve a tu proyecto en Appwrite Console
   - Copia el ID del proyecto

2. **API Key**:
   - Settings → API Keys
   - Crea una nueva key con los permisos necesarios

3. **Database ID**:
   - Databases → Selecciona tu database
   - Copia el Database ID

## 🔄 Regenerar los Scripts

Si necesitas actualizar los scripts basándote en cambios en la estructura actual:

```bash
node scripts/export-collections.js
```

Esto sobrescribirá todos los archivos en `migracion_bd/` con la estructura actual de Appwrite.

## ⚠️ Notas Importantes

1. **Orden de Creación**: Algunas colecciones tienen relaciones. Se recomienda crearlas en el siguiente orden:
   - users_profiles
   - categories
   - subcategories
   - vendors
   - Todo lo demás

2. **IDs de Colección**: Los scripts usan los IDs originales. Si deseas usar IDs diferentes, edita la constante `COLLECTION_ID` en cada script.

3. **Permisos**: Los permisos están configurados según el proyecto original. Revísalos y ajústalos según tus necesidades de seguridad.

4. **Atributos Enum**: Algunos campos tienen valores específicos permitidos (ej: status, role). Asegúrate que estos valores coincidan con tu lógica de negocio.

## 📊 Resumen de Colecciones

| Colección | Atributos | Índices | Permisos |
|-----------|-----------|---------|----------|
| users_profiles | 5 | 0 | read(any), create/update(users) |
| categories | 5 | 0 | read(any) |
| subcategories | 5 | 0 | read(any) |
| vendors | 18 | 0 | read(any), create/update/delete(users) |
| vendor_extended_info | 11 | 0 | read(any), create/update(users) |
| vendor_requests | 15 | 0 | read/create(any) |
| reviews | 5 | 0 | read(any), create(users) |
| favorites | 4 | 0 | read/create/delete(users) |
| advertisements | 12 | 0 | read(any), create/update(users) |
| news | 7 | 0 | read(any) |
| events | 9 | 0 | read(any) |
| senior_activities | 9 | 0 | read(any), create/update/delete(users) |
| bus_routes | 7 | 0 | read(any) |
| drivers | 10 | 0 | read(any), create/update(users) |
| shared_rides | 13 | 0 | read(any), create/update(users) |
| rentals | 18 | 4 | read(any), create/update(users) |
| classifieds | 13 | 4 | read(any), create/update(users) |
| jobs | 13 | 5 | read(any), create/update(users) |

## 🆘 Solución de Problemas

### Error: "Collection already exists"
- La colección ya fue creada. Elimínala primero o cambia el `COLLECTION_ID`.

### Error: "Attribute already exists"
- Algunos atributos ya existen. El script continuará con los siguientes.

### Error: "Invalid credentials"
- Verifica que el Project ID, API Key y Database ID sean correctos.
- Asegúrate que la API Key tenga los permisos necesarios.

## 📄 Licencia

Scripts generados automáticamente para el proyecto **AltioraNovaterra**.

---
**Fecha de generación**: 2026-01-19
**Versión de Appwrite**: Compatible con Appwrite 1.4+
