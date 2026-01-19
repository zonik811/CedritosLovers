// Script de migración para la colección: users_profiles
// ID de la colección: users_profiles
// Generado automáticamente el: 2026-01-19T15:03:12.867Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'users_profiles';
const COLLECTION_NAME = 'users_profiles';

async function createCollection() {
    try {
        console.log('📦 Creando colección: users_profiles\n');

        // 1. Crear la colección
        console.log('Creando estructura de colección...');
        const newCollection = await databases.createCollection(
            DATABASE_ID,
            COLLECTION_ID,
            COLLECTION_NAME,
            [
          "create(\"any\")",
          "read(\"any\")",
          "create(\"users\")",
          "update(\"users\")"
],
            false, // documentSecurity
            true // enabled
        );
        console.log('✅ Colección creada\n');

        // 2. Crear atributos
        console.log('Creando atributos...');
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'userId', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'displayName', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'role', undefined, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'phone', 50, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'avatar', 255, false);

        // 3. Crear índices
        console.log('\nCreando índices...');
        // No hay índices para crear

        console.log('\n🎉 Colección "users_profiles" creada exitosamente!');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.response) {
            console.error('Response:', JSON.stringify(error.response, null, 2));
        }
    }
}

// Ejecutar la creación
createCollection();

/*
===========================================
INFORMACIÓN DE LA COLECCIÓN
===========================================

Nombre: users_profiles
ID: users_profiles
Document Security: false
Enabled: true

PERMISOS:
  - create("any")
  - read("any")
  - create("users")
  - update("users")

ATRIBUTOS (5):
  - userId (string) size:255 [REQUIRED]
  - displayName (string) size:255 [REQUIRED]
  - role (string) size:undefined [REQUIRED]
  - phone (string) size:50
  - avatar (string) size:255

ÍNDICES (0):
  (ninguno)

===========================================
*/
