// Script Simplificado para Crear Todas las Colecciones
// Cedritos Database Migration
// Este script es para ejecutar antes de ejecutar los individuales

const fs = require('fs');
const path = require('path');

// Credenciales correctas
const PROJECT_ID = '696e4833002b2bc2eae2';
const API_KEY = 'standard_ed198e94ab5af181bb062c7339776eb81060f3c767bafe0815100d4b39305d72ab036c89ddc237422d65b60a50b6b2ef25f4ce7ffda58ad689dbab152e1ef12fd423a1c73fbccd43128161813be1bd95639085e295276e8b44deadfc7d20c17419540e6e67d8f0cdfbb47e81d69dfcd41141d79f6a93dbdf07d8f83591bde61a';
const DATABASE_ID = '696e488c001af3b3a592';
const ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';

const scripts = [
    'users_profiles.js',
    'categories.js',
    'subcategories.js',
    'vendors.js',
    'vendor_extended_info.js',
    'vendor_requests.js',
    'reviews.js',
    'favorites.js',
    'news.js',
    'events.js',
    'senior_activities.js',
    'advertisements.js',
    'bus_routes.js',
    'drivers.js',
    'shared_rides.js',
    'rentals.js',
    'classifieds.js',
    'jobs.js'
];

console.log('🔧 Actualizando credenciales en todos los scripts...\n');

scripts.forEach((scriptName, index) => {
    const filePath = path.join(__dirname, scriptName);

    try {
        let content = fs.readFileSync(filePath, 'utf8');

        // Reemplazar las credenciales
        content = content.replace(/\.setProject\('TU_PROJECT_ID'\)/g, `.setProject('${PROJECT_ID}')`);
        content = content.replace(/\.setKey\('TU_API_KEY'\)/g, `.setKey('${API_KEY}')`);
        content = content.replace(/const DATABASE_ID = 'TU_DATABASE_ID';/g, `const DATABASE_ID = '${DATABASE_ID}';`);

        fs.writeFileSync(filePath, content);
        console.log(`✅ [${index + 1}/${scripts.length}] ${scriptName} actualizado`);
    } catch (error) {
        console.error(`❌ Error actualizando ${scriptName}:`, error.message);
    }
});

console.log('\n🎉 ¡Todos los scripts han sido actualizados!');
console.log('\nAhora puedes ejecutar:');
console.log('  node migracion_bd/crear-todas-las-colecciones.js');
