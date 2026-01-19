// Script de migración para la colección: senior_activities
// ID de la colección: senior_activities
// Generado automáticamente el: 2026-01-19T15:03:14.595Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'senior_activities';
const COLLECTION_NAME = 'senior_activities';

async function createCollection() {
    try {
        console.log('📦 Creando colección: senior_activities\n');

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
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'title', 200, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'description', 2000, true);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'activityDate', true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'location', 200, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'responsibleName', 100, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'contactInfo', 100, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'image', 500, false);
        await databases.createBooleanAttribute(DATABASE_ID, COLLECTION_ID, 'isActive', true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'createdBy', 200, false);

        // 3. Crear índices
        console.log('\nCreando índices...');
        // No hay índices para crear

        console.log('\n🎉 Colección "senior_activities" creada exitosamente!');
        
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

Nombre: senior_activities
ID: senior_activities
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - read("users")
  - update("users")
  - delete("users")

ATRIBUTOS (9):
  - title (string) size:200 [REQUIRED]
  - description (string) size:2000 [REQUIRED]
  - activityDate (datetime) [REQUIRED]
  - location (string) size:200
  - responsibleName (string) size:100
  - contactInfo (string) size:100
  - image (string) size:500
  - isActive (boolean) [REQUIRED]
  - createdBy (string) size:200

ÍNDICES (0):
  (ninguno)

===========================================
*/
