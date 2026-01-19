// Script de migración para la colección: drivers
// ID de la colección: drivers
// Generado automáticamente el: 2026-01-19T15:03:15.771Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'drivers';
const COLLECTION_NAME = 'drivers';

async function createCollection() {
    try {
        console.log('📦 Creando colección: drivers\n');

        // 1. Crear la colección
        console.log('Creando estructura de colección...');
        const newCollection = await databases.createCollection(
            DATABASE_ID,
            COLLECTION_ID,
            COLLECTION_NAME,
            [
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
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'userId', 256, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'userName', 256, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'phone', 20, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vehiclePlate', 20, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vehicleModel', 100, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vehicleColor', 50, true);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'totalSeats', true, -9223372036854776000, 9223372036854776000);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'regularSchedule', 500, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'status', undefined, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'approvedBy', 256, false);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'requestedAt', true);

        // 3. Crear índices
        console.log('\nCreando índices...');
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'userId_idx', 'key', ["userId"], ["ASC"]);
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'status_idx', 'key', ["status"], ["ASC"]);

        console.log('\n🎉 Colección "drivers" creada exitosamente!');
        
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

Nombre: drivers
ID: drivers
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - update("users")

ATRIBUTOS (11):
  - userId (string) size:256 [REQUIRED]
  - userName (string) size:256 [REQUIRED]
  - phone (string) size:20 [REQUIRED]
  - vehiclePlate (string) size:20 [REQUIRED]
  - vehicleModel (string) size:100 [REQUIRED]
  - vehicleColor (string) size:50 [REQUIRED]
  - totalSeats (integer) min:-9223372036854776000 max:9223372036854776000 [REQUIRED]
  - regularSchedule (string) size:500
  - status (string) size:undefined [REQUIRED]
  - approvedBy (string) size:256
  - requestedAt (datetime) [REQUIRED]

ÍNDICES (2):
  - userId_idx (key) => [userId] orders:[ASC]
  - status_idx (key) => [status] orders:[ASC]

===========================================
*/
