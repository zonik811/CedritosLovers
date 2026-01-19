// Script Maestro para crear TODAS las colecciones en orden
// AltioraNovaterra - Base de Datos Completa
// Generado: 2026-01-19

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// ✅ Credenciales configuradas para Cedritos
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2')
    .setKey('standard_e37a8745f61343b064684a23292b14e1e34439e88bcf140c85f2e37d7fc7d0433a855b224243c3277891047974fec60dcd57cecaf5f70b475756a7ad7b47bc4b4482c90be9aa0f5ddff1fbdb5fb1668117daf29cec682e4be09b57447f65ba820e816f343bc68bb5ef430c3b6938eb52d3391294af7a945005968d6a91e5aee9');

const DATABASE_ID = '696e488c001af3b3a592';

// Lista de colecciones en orden de creación recomendado
const COLECCIONES = [
    // Primero: Base de usuarios
    {
        id: 'users_profiles',
        nombre: 'Perfiles de Usuario',
        dependencias: []
    },

    // Segundo: Categorización
    {
        id: 'categories',
        nombre: 'Categorías',
        dependencias: []
    },
    {
        id: 'subcategories',
        nombre: 'Subcategorías',
        dependencias: ['categories']
    },

    // Tercero: Vendors
    {
        id: 'vendors',
        nombre: 'Vendors/Tiendas',
        dependencias: ['users_profiles', 'categories', 'subcategories']
    },
    {
        id: 'vendor_extended_info',
        nombre: 'Información Extendida de Vendors',
        dependencias: ['vendors']
    },
    {
        id: 'vendor_requests',
        nombre: 'Solicitudes de Vendors',
        dependencias: ['users_profiles', 'categories', 'subcategories']
    },

    // Cuarto: Funcionalidades relacionadas a vendors
    {
        id: 'reviews',
        nombre: 'Reseñas',
        dependencias: ['vendors', 'users_profiles']
    },
    {
        id: 'favorites',
        nombre: 'Favoritos',
        dependencias: ['users_profiles', 'vendors']
    },

    // Quinto: Contenido y eventos
    {
        id: 'news',
        nombre: 'Noticias',
        dependencias: ['users_profiles']
    },
    {
        id: 'events',
        nombre: 'Eventos',
        dependencias: ['users_profiles']
    },
    {
        id: 'senior_activities',
        nombre: 'Actividades para Adultos Mayores',
        dependencias: []
    },

    // Sexto: Publicidad
    {
        id: 'advertisements',
        nombre: 'Anuncios Publicitarios',
        dependencias: ['users_profiles', 'vendors']
    },

    // Séptimo: Transporte
    {
        id: 'bus_routes',
        nombre: 'Rutas de Autobús',
        dependencias: []
    },
    {
        id: 'drivers',
        nombre: 'Conductores',
        dependencias: ['users_profiles']
    },
    {
        id: 'shared_rides',
        nombre: 'Viajes Compartidos',
        dependencias: ['users_profiles', 'drivers']
    },

    // Octavo: Clasificados
    {
        id: 'rentals',
        nombre: 'Arriendos',
        dependencias: ['users_profiles']
    },
    {
        id: 'classifieds',
        nombre: 'Clasificados',
        dependencias: ['users_profiles']
    },
    {
        id: 'jobs',
        nombre: 'Empleos',
        dependencias: ['users_profiles']
    }
];

async function crearTodasLasColecciones() {
    console.log('🚀 Iniciando creación de TODAS las colecciones de AltioraNovaterra\n');
    console.log('='.repeat(70));
    console.log(`Total de colecciones a crear: ${COLECCIONES.length}`);
    console.log('='.repeat(70));
    console.log('\n');

    let exitosas = 0;
    let fallidas = 0;
    const errores = [];

    for (let i = 0; i < COLECCIONES.length; i++) {
        const coleccion = COLECCIONES[i];
        console.log(`\n[${i + 1}/${COLECCIONES.length}] Creando: ${coleccion.nombre} (${coleccion.id})`);

        if (coleccion.dependencias.length > 0) {
            console.log(`   Dependencias: ${coleccion.dependencias.join(', ')}`);
        }

        try {
            // Importar y ejecutar el script individual
            const crearColeccion = require(`./${coleccion.id}.js`);

            // Pequeña pausa para evitar rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));

            console.log(`   ✅ ${coleccion.nombre} creada exitosamente`);
            exitosas++;

        } catch (error) {
            console.error(`   ❌ Error creando ${coleccion.nombre}:`, error.message);
            fallidas++;
            errores.push({
                coleccion: coleccion.nombre,
                id: coleccion.id,
                error: error.message
            });
        }
    }

    // Resumen final
    console.log('\n');
    console.log('='.repeat(70));
    console.log('📊 RESUMEN DE MIGRACIÓN');
    console.log('='.repeat(70));
    console.log(`✅ Exitosas: ${exitosas}/${COLECCIONES.length}`);
    console.log(`❌ Fallidas:  ${fallidas}/${COLECCIONES.length}`);

    if (errores.length > 0) {
        console.log('\n❌ Errores encontrados:');
        errores.forEach((err, idx) => {
            console.log(`   ${idx + 1}. ${err.coleccion} (${err.id}): ${err.error}`);
        });
    }

    console.log('\n');

    if (exitosas === COLECCIONES.length) {
        console.log('🎉 ¡MIGRACIÓN COMPLETADA EXITOSAMENTE!');
        console.log('✨ Todas las colecciones han sido creadas correctamente.');
    } else if (exitosas > 0) {
        console.log('⚠️  MIGRACIÓN PARCIALMENTE COMPLETADA');
        console.log(`   ${exitosas} colecciones creadas, ${fallidas} fallaron.`);
        console.log('   Revisa los errores arriba y ejecuta manualmente las colecciones faltantes.');
    } else {
        console.log('💥 MIGRACIÓN FALLIDA');
        console.log('   No se pudo crear ninguna colección.');
        console.log('   Verifica tus credenciales de Appwrite y permisos.');
    }

    console.log('\n');
}

// Verificar que las credenciales fueron configuradas
function verificarCredenciales() {
    const projectId = client.config.project;

    if (projectId === 'TU_PROJECT_ID' || !projectId) {
        console.error('❌ ERROR: Las credenciales no han sido configuradas.');
        console.error('');
        console.error('Por favor edita este archivo y reemplaza:');
        console.error('  - TU_PROJECT_ID con tu Project ID real');
        console.error('  - TU_API_KEY con tu API Key real');
        console.error('  - TU_DATABASE_ID con tu Database ID real');
        console.error('');
        process.exit(1);
    }

    if (DATABASE_ID === 'TU_DATABASE_ID' || !DATABASE_ID) {
        console.error('❌ ERROR: El DATABASE_ID no ha sido configurado.');
        console.error('');
        console.error('Por favor edita este archivo y reemplaza:');
        console.error('  - TU_DATABASE_ID con tu Database ID real');
        console.error('');
        process.exit(1);
    }

    console.log('✅- Credenciales configuradas correctamente\n');
}

// Ejecutar
verificarCredenciales();
crearTodasLasColecciones();

/*
===========================================
INSTRUCCIONES DE USO
===========================================

1. Edita las líneas 10-12 de este archivo:
   - Reemplaza 'TU_PROJECT_ID' con tu Project ID de Appwrite
   - Reemplaza 'TU_API_KEY' con tu API Key de Appwrite
   - Reemplaza 'TU_DATABASE_ID' con tu Database ID de Appwrite

2. Ejecuta el script:
   node crear-todas-las-colecciones.js

3. Espera a que se creen todas las colecciones (puede tomar varios minutos)

4. Revisa el resumen final para confirmar que todo se creó exitosamente

NOTAS:
- El script crea las colecciones en orden de dependencias
- Hay una pausa de 1 segundo entre colecciones para evitar rate limiting
- Si alguna colección falla, puedes ejecutar su script individual manualmente
- El script muestra un resumen detallado al final

===========================================
*/
