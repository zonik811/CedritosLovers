// Script de migración para la colección: Vendor Requests
// ID de la colección: vendor_requests
// Generado automáticamente el: 2026-01-19T15:03:14.115Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'vendor_requests';
const COLLECTION_NAME = 'Vendor Requests';

async function createCollection() {
    try {
        console.log('📦 Creando colección: Vendor Requests\n');

        // 1. Crear la colección
        console.log('Creando estructura de colección...');
        const newCollection = await databases.createCollection(
            DATABASE_ID,
            COLLECTION_ID,
            COLLECTION_NAME,
            [
          "read(\"any\")",
          "create(\"users\")",
          "update(\"users\")",
          "delete(\"users\")"
],
            false, // documentSecurity
            true // enabled
        );
        console.log('✅ Colección creada\n');

        // 2. Crear atributos
        console.log('Creando atributos...');
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'userId', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'businessName', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'categoryId', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'subcategoryId', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'description', 2000, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'contactType', undefined, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'whatsappNumber', 50, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'email', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'status', undefined, false, 'pending');
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'adminNotes', 1000, false);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'submittedAt', true);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'reviewedAt', false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'reviewedBy', 255, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'coverImage', 200, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'logo', 255, false);

        // 3. Crear índices
        console.log('\nCreando índices...');
        // No hay índices para crear

        console.log('\n🎉 Colección "Vendor Requests" creada exitosamente!');
        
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

Nombre: Vendor Requests
ID: vendor_requests
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - update("users")
  - delete("users")

ATRIBUTOS (15):
  - userId (string) size:255 [REQUIRED]
  - businessName (string) size:255 [REQUIRED]
  - categoryId (string) size:255 [REQUIRED]
  - subcategoryId (string) size:255 [REQUIRED]
  - description (string) size:2000 [REQUIRED]
  - contactType (string) size:undefined [REQUIRED]
  - whatsappNumber (string) size:50
  - email (string) size:255 [REQUIRED]
  - status (string) size:undefined default:"pending"
  - adminNotes (string) size:1000
  - submittedAt (datetime) [REQUIRED]
  - reviewedAt (datetime)
  - reviewedBy (string) size:255
  - coverImage (string) size:200
  - logo (string) size:255

ÍNDICES (0):
  (ninguno)

===========================================
*/
