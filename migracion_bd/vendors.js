// Script de migración para la colección: Vendors
// ID de la colección: vendors
// Generado automáticamente el: 2026-01-19T15:03:14.263Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'vendors';
const COLLECTION_NAME = 'Vendors';

async function createCollection() {
    try {
        console.log('📦 Creando colección: Vendors\n');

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
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'name', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'description', 5000, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'categoryId', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'subcategoryId', 255, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'contactType', undefined, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'whatsappNumber', 50, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'catalogUrl', 500, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'logo', 255, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'coverImage', 255, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'hours', 200, false);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'address', 300, false);
        // Tipo de atributo desconocido: double para averageRating
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'totalReviews', false, 0, 9223372036854776000, 0);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'status', undefined, false, 'approved');
        await databases.createBooleanAttribute(DATABASE_ID, COLLECTION_ID, 'isActive', false, true);
        await databases.createBooleanAttribute(DATABASE_ID, COLLECTION_ID, 'createdBy', false, false);
        await databases.createBooleanAttribute(DATABASE_ID, COLLECTION_ID, 'isSeniorFriendly', false);

        // 3. Crear índices
        console.log('\nCreando índices...');
        // No hay índices para crear

        console.log('\n🎉 Colección "Vendors" creada exitosamente!');
        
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

Nombre: Vendors
ID: vendors
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - update("users")
  - delete("users")

ATRIBUTOS (18):
  - userId (string) size:255 [REQUIRED]
  - name (string) size:255 [REQUIRED]
  - description (string) size:5000 [REQUIRED]
  - categoryId (string) size:255 [REQUIRED]
  - subcategoryId (string) size:255 [REQUIRED]
  - contactType (string) size:undefined [REQUIRED]
  - whatsappNumber (string) size:50
  - catalogUrl (string) size:500
  - logo (string) size:255
  - coverImage (string) size:255
  - hours (string) size:200
  - address (string) size:300
  - averageRating (double) default:"0"
  - totalReviews (integer) min:0 max:9223372036854776000 default:"0"
  - status (string) size:undefined default:"approved"
  - isActive (boolean) default:"true"
  - createdBy (boolean) default:"false"
  - isSeniorFriendly (boolean)

ÍNDICES (0):
  (ninguno)

===========================================
*/
