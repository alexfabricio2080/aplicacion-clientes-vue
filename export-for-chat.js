const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

function exportForChat() {
  const output = fs.createWriteStream(path.join(__dirname, 'app-para-chat.zip'));
  const archive = archiver('zip', { zlib: { level: 9 } });

  output.on('close', () => {
    console.log('Exportación completada: app-para-chat.zip');
  });

  archive.on('error', (err) => {
    throw err;
  });

  archive.pipe(output);

  // Agregar archivos principales
  archive.file('index.html', fs.readFileSync('index.html'));
  archive.file('assets/app.css', fs.readFileSync('assets/app.css'));
  archive.file('assets/app.js', fs.readFileSync('assets/app.js'));

  // Agregar archivos adicionales si existen
  const assetFiles = fs.readdirSync('assets');
  assetFiles.forEach(file => {
    if (!file.includes('app.') && !file.includes('chunk-vendors')) {
      archive.file(`assets/${file}`, fs.readFileSync(`assets/${file}`));
    }
  });

  // Crear un archivo README con instrucciones
  const readmeContent = `
# Aplicación de Gestión de Clientes - Para Chat

## Descripción
Esta es una versión compilada de la aplicación Vue.js para gestión de clientes.

## Archivos principales:
- index.html: Archivo HTML principal
- assets/app.css: Estilos compilados
- assets/app.js: JavaScript compilado

## Cómo ejecutar:
1. Abre index.html en un navegador
2. O usa un servidor local:
   - Python: python -m http.server 8080
   - Node.js: node server.js

## Personalización:
- Edita index.html para cambiar el título o estructura
- Edita assets/app.css para modificar estilos
- Edita assets/app.js para cambiar funcionalidad (con cuidado)

## Última actualización: ${new Date().toISOString()}
`;

  archive.append(readmeContent, { name: 'README.md' });

  // Crear un archivo de cambios
  const cambiosContent = `
# Registro de Cambios

## ${new Date().toISOString()}
- Exportación inicial para chat
- Versión compilada lista para usar

## Cambios realizados:
- Compilación de Vue.js a archivos estáticos
- Optimización para producción
- Preparación para edición manual
`;

  archive.append(cambiosContent, { name: 'CAMBIOS.md' });

  archive.finalize();
}

// Instalar archiver si no está instalado
try {
  require.resolve('archiver');
  exportForChat();
} catch (e) {
  console.log('Instalando archiver...');
  require('child_process').exec('npm install archiver', (error, stdout, stderr) => {
    if (error) {
      console.error('Error al instalar archiver:', error);
      return;
    }
    console.log('Archiver instalado. Ejecutando exportación...');
    exportForChat();
  });
}