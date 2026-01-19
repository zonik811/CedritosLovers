// Test de Conexión Simple a Appwrite
const sdk = require('node-appwrite');

const client = new sdk.Client();
const databases = new sdk.Databases(client);

// Credenciales
client
    .setEndpoint('https://nyc.cloud.appwrite.io/v1')
    .setProject('696e4833002b2bc2eae2')
    .setKey('standard_ed198e94ab5af181bb062c7339776eb81060f3c767bafe0815100d4b39305d72ab036c89ddc237422d65b60a50b6b2ef25f4ce7ffda58ad689dbab152e1ef12fd423a1c73fbccd43128161813be1bd95639085e295276e8b44deadfc7d20c17419540e6e67d8f0cdfbb47e81d69dfcd41141d79f6a93dbdf07d8f83591bde61a');

const DATABASE_ID = '696e488c001af3b3a592';

async function testConnection() {
    console.log('🔌 Probando conexión a Appwrite...\n');
    console.log('Endpoint:', 'https://nyc.cloud.appwrite.io/v1');
    console.log('Project ID:', '696e4833002b2bc2eae2');
    console.log('Database ID:', DATABASE_ID);
    console.log('\n');

    try {
        // Intentar obtener información de la base de datos
        console.log('📡 Intentando obtener información de la base de datos...');
        const database = await databases.get(DATABASE_ID);

        console.log('\n✅ ¡CONEXIÓN EXITOSA!\n');
        console.log('Información de la base de datos:');
        console.log('  - Nombre:', database.name);
        console.log('  - ID:', database.$id);
        console.log('  - Creada:', database.$createdAt);
        console.log('  - Actualizada:', database.$updatedAt);
        console.log('\n');

        // Intentar listar colecciones existentes
        console.log('📋 Listando colecciones existentes...');
        const collections = await databases.listCollections(DATABASE_ID);

        console.log(`\n✅ Total de colecciones: ${collections.total}`);
        if (collections.total > 0) {
            console.log('\nColecciones encontradas:');
            collections.collections.forEach((col, idx) => {
                console.log(`  ${idx + 1}. ${col.name} (${col.$id})`);
            });
        } else {
            console.log('\nNo hay colecciones creadas aún.');
        }

        console.log('\n✨ La conexión funciona perfectamente!');

    } catch (error) {
        console.error('\n❌ ERROR DE CONEXIÓN\n');
        console.error('Tipo:', error.type);
        console.error('Código:', error.code);
        console.error('Mensaje:', error.message);

        if (error.response) {
            console.error('\nRespuesta completa:', JSON.stringify(error.response, null, 2));
        }
    }
}

testConnection();
