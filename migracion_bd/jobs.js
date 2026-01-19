// Script de migración para la colección: jobs
// ID de la colección: jobs
// Generado automáticamente el: 2026-01-19T15:03:15.614Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'jobs';
const COLLECTION_NAME = 'jobs';

async function createCollection() {
    try {
        console.log('📦 Creando colección: jobs\n');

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
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vendorId', 256, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vendorName', 256, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vendorImage', 200, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'title', 200, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'description', 2000, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'salary', 100, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'location', 100, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'requirements', 1000, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'contactPhone', 256, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'contactEmail', 200, false);
        await databases.createBooleanAttribute(DATABASE_ID, COLLECTION_ID, 'isActive', true);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'createdAt', false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'jobType', undefined, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'planType', undefined, true);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'publicationPrice', true, -9223372036854776000, 9223372036854776000);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'status', undefined, true);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'startDate', false);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'endDate', false);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'requestedAt', true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'approvedB', 256, false);

        // 3. Crear índices
        console.log('\nCreando índices...');
        // No hay índices para crear

        console.log('\n🎉 Colección "jobs" creada exitosamente!');
        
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

Nombre: jobs
ID: jobs
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - update("users")

ATRIBUTOS (20):
  - vendorId (string) size:256 [REQUIRED]
  - vendorName (string) size:256 [REQUIRED]
  - vendorImage (string) size:200
  - title (string) size:200 [REQUIRED]
  - description (string) size:2000 [REQUIRED]
  - salary (string) size:100
  - location (string) size:100
  - requirements (string) size:1000
  - contactPhone (string) size:256 [REQUIRED]
  - contactEmail (string) size:200
  - isActive (boolean) [REQUIRED]
  - createdAt (datetime)
  - jobType (string) size:undefined [REQUIRED]
  - planType (string) size:undefined [REQUIRED]
  - publicationPrice (integer) min:-9223372036854776000 max:9223372036854776000 [REQUIRED]
  - status (string) size:undefined [REQUIRED]
  - startDate (datetime)
  - endDate (datetime)
  - requestedAt (datetime) [REQUIRED]
  - approvedB (string) size:256

ÍNDICES (0):
  (ninguno)

===========================================
*/
