// Script de migración para la colección: vendor_extended_info
// ID de la colección: vendor_extended_info
// Generado automáticamente el: 2026-01-19T15:03:14.720Z

const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Configurar credenciales de Appwrite
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2') // Reemplazar con tu Project ID
    .setKey('standard_702456581f47c8325cbc80518953de30e26e61e249c304f38b18a1e6a77b6100ba6eed053bb236a18f7a82d3d4d71ba69d8dec7461a94fc18a11397381d80145bdd8518c6c8bbc26d0108cfebbd43ff1bdbae195c9a820a2d78f3a3da5645e3d80b9ca6102d249acd0bab126317eb8433d2e516adf68c5c1b661cd2ebed2be0d'); // Reemplazar con tu API Key

const DATABASE_ID = '696e488c001af3b3a592'; // Reemplazar con tu Database ID
const COLLECTION_ID = 'vendor_extended_info';
const COLLECTION_NAME = 'vendor_extended_info';

async function createCollection() {
    try {
        console.log('📦 Creando colección: vendor_extended_info\n');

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
          "create(\"user:6949d9a166e5ffd36c3c\")",
          "read(\"user:6949d9a166e5ffd36c3c\")",
          "update(\"user:6949d9a166e5ffd36c3c\")",
          "delete(\"user:6949d9a166e5ffd36c3c\")",
          "create(\"user:694ab8b7003d7bebf664\")",
          "read(\"user:694ab8b7003d7bebf664\")",
          "update(\"user:694ab8b7003d7bebf664\")",
          "delete(\"user:694ab8b7003d7bebf664\")"
],
            false, // documentSecurity
            true // enabled
        );
        console.log('✅ Colección creada\n');

        // 2. Crear atributos
        console.log('Creando atributos...');
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'vendorId', 255, true);
        await databases.createBooleanAttribute(DATABASE_ID, COLLECTION_ID, 'hasDelivery', true);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'deliveryFee', false, -9223372036854776000, 9223372036854776000, 0);
        await databases.createIntegerAttribute(DATABASE_ID, COLLECTION_ID, 'minDeliveryAmount', false, -9223372036854776000, 9223372036854776000, 0);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'schedule', 5000, true);
        await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'specialHours', 2000, false);
        await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'updated', true);

        // 3. Crear índices
        console.log('\nCreando índices...');
        await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'idx_vendorId', 'key', ["vendorId"], ["ASC"]);

        console.log('\n🎉 Colección "vendor_extended_info" creada exitosamente!');
        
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

Nombre: vendor_extended_info
ID: vendor_extended_info
Document Security: false
Enabled: true

PERMISOS:
  - read("any")
  - create("users")
  - read("users")
  - update("users")
  - create("user:6949d9a166e5ffd36c3c")
  - read("user:6949d9a166e5ffd36c3c")
  - update("user:6949d9a166e5ffd36c3c")
  - delete("user:6949d9a166e5ffd36c3c")
  - create("user:694ab8b7003d7bebf664")
  - read("user:694ab8b7003d7bebf664")
  - update("user:694ab8b7003d7bebf664")
  - delete("user:694ab8b7003d7bebf664")

ATRIBUTOS (7):
  - vendorId (string) size:255 [REQUIRED]
  - hasDelivery (boolean) [REQUIRED]
  - deliveryFee (integer) min:-9223372036854776000 max:9223372036854776000 default:"0"
  - minDeliveryAmount (integer) min:-9223372036854776000 max:9223372036854776000 default:"0"
  - schedule (string) size:5000 [REQUIRED]
  - specialHours (string) size:2000
  - updated (datetime) [REQUIRED]

ÍNDICES (1):
  - idx_vendorId (key) => [vendorId] orders:[ASC]

===========================================
*/
