// Script de migración para la colección: shared_rides
// ID de la colección: shared_rides
// Generado automáticamente el: 2026-01-19T15:03:15.909Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'shared_rides';
const COLLECTION_NAME = 'shared_rides';

async function createCollection() {
    try {
        console.log('📦 Creando colección: shared_rides\n');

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
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'driverId', 256, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'driverName', 256, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'driverPhone', 20, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vehiclePlate', 20, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vehicleModel', 100, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vehicleColor', 50, true);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'date', false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'departureTime', 10, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'returnTime', 200, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'route', 500, true);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'totalSeats', true, -9223372036854776000, 9223372036854776000);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'availableSeats', true, -9223372036854776000, 9223372036854776000);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'reservations', 256, false, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'status', undefined, true);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'createdAt', true);

        // 3. Crear índices
        console.log('\nCreando índices...');
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'driverId_idx', 'key', ["driverId"], ["ASC"]);
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'date_idx', 'key', ["date"], ["ASC"]);
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'status_idx', 'key', ["status"], ["ASC"]);

        console.log('\n🎉 Colección "shared_rides" creada exitosamente!');
        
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

Nombre: shared_rides
ID: shared_rides
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - update("users")

ATRIBUTOS (15):
  - driverId (string) size:256 [REQUIRED]
  - driverName (string) size:256 [REQUIRED]
  - driverPhone (string) size:20 [REQUIRED]
  - vehiclePlate (string) size:20 [REQUIRED]
  - vehicleModel (string) size:100 [REQUIRED]
  - vehicleColor (string) size:50 [REQUIRED]
  - date (datetime)
  - departureTime (string) size:10 [REQUIRED]
  - returnTime (string) size:200
  - route (string) size:500 [REQUIRED]
  - totalSeats (integer) min:-9223372036854776000 max:9223372036854776000 [REQUIRED]
  - availableSeats (integer) min:-9223372036854776000 max:9223372036854776000 [REQUIRED]
  - reservations (string) size:256 [ARRAY]
  - status (string) size:undefined [REQUIRED]
  - createdAt (datetime) [REQUIRED]

ÍNDICES (3):
  - driverId_idx (key) => [driverId] orders:[ASC]
  - date_idx (key) => [date] orders:[ASC]
  - status_idx (key) => [status] orders:[ASC]

===========================================
*/
