// Script de migración para la colección: rentals
// ID de la colección: rentals
// Generado automáticamente el: 2026-01-19T15:03:15.144Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'rentals';
const COLLECTION_NAME = 'rentals';

async function createCollection() {
    try {
        console.log('📦 Creando colección: rentals\n');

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
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'userPhone', 20, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'propertyType', undefined, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'title', 200, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'description', 1000, true);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'price', true, -9223372036854776000, 9223372036854776000);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'address', 300, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'externalUrl', undefined, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'planType', undefined, true);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'planDays', true, -9223372036854776000, 9223372036854776000);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'publicationPrice', true, -9223372036854776000, 9223372036854776000);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'status', undefined, true);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'startDate', false);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'endDate', false);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'requestedAt', true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'approvedBy', 256, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'images', 500, false, true);

        // 3. Crear índices
        console.log('\nCreando índices...');
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'status_idx', 'key', ["status"], ["ASC"]);
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'userId_idx', 'key', ["userId"], ["ASC"]);
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'propertyType_idx', 'key', ["propertyType"], ["ASC"]);
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'endDate_idx', 'key', ["endDate"], ["ASC"]);

        console.log('\n🎉 Colección "rentals" creada exitosamente!');
        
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

Nombre: rentals
ID: rentals
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - update("users")

ATRIBUTOS (18):
  - userId (string) size:256 [REQUIRED]
  - userName (string) size:256 [REQUIRED]
  - userPhone (string) size:20 [REQUIRED]
  - propertyType (string) size:undefined
  - title (string) size:200 [REQUIRED]
  - description (string) size:1000 [REQUIRED]
  - price (integer) min:-9223372036854776000 max:9223372036854776000 [REQUIRED]
  - address (string) size:300
  - externalUrl (string) size:undefined
  - planType (string) size:undefined [REQUIRED]
  - planDays (integer) min:-9223372036854776000 max:9223372036854776000 [REQUIRED]
  - publicationPrice (integer) min:-9223372036854776000 max:9223372036854776000 [REQUIRED]
  - status (string) size:undefined [REQUIRED]
  - startDate (datetime)
  - endDate (datetime)
  - requestedAt (datetime) [REQUIRED]
  - approvedBy (string) size:256
  - images (string) size:500 [ARRAY]

ÍNDICES (4):
  - status_idx (key) => [status] orders:[ASC]
  - userId_idx (key) => [userId] orders:[ASC]
  - propertyType_idx (key) => [propertyType] orders:[ASC]
  - endDate_idx (key) => [endDate] orders:[ASC]

===========================================
*/
