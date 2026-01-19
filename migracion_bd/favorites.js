// Script de migración para la colección: favorites
// ID de la colección: favorites
// Generado automáticamente el: 2026-01-19T15:03:14.850Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'favorites';
const COLLECTION_NAME = 'favorites';

async function createCollection() {
    try {
        console.log('📦 Creando colección: favorites\n');

        // 1. Crear la colección
        console.log('Creando estructura de colección...');
        const newCollection = await databases.createCollection(
            DATABASE_ID,
            COLLECTION_ID,
            COLLECTION_NAME,
            [
          "read(\"any\")",
          "create(\"users\")",
          "read(\"users\")",
          "update(\"users\")",
          "delete(\"users\")"
],
            false, // documentSecurity
            true // enabled
        );
        console.log('✅ Colección creada\n');

        // 2. Crear atributos
        console.log('Creando atributos...');
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'userId', 256, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vendorId', 256, true);

        // 3. Crear índices
        console.log('\nCreando índices...');
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'userId_idx', 'key', ["userId"], ["ASC"]);
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'unique_favorite', 'unique', ["userId","vendorId"], ["ASC","ASC"]);

        console.log('\n🎉 Colección "favorites" creada exitosamente!');
        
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

Nombre: favorites
ID: favorites
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - read("users")
  - update("users")
  - delete("users")

ATRIBUTOS (2):
  - userId (string) size:256 [REQUIRED]
  - vendorId (string) size:256 [REQUIRED]

ÍNDICES (2):
  - userId_idx (key) => [userId] orders:[ASC]
  - unique_favorite (unique) => [userId, vendorId] orders:[ASC, ASC]

===========================================
*/
