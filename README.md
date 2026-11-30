# NUBELO APP

Aplicación meteorológica progresiva (PWA) en español. Permite buscar ciudades, consultar el pronóstico y revisar alertas calculadas a partir de datos de Open-Meteo. Está desarrollada por VORTEX WEB como un sitio estático, sin dependencias de compilación ni variables de entorno.

## Funciones

- Búsqueda de ciudades y consulta opcional de la ubicación actual.
- Condiciones actuales, pronóstico por hora y a 7 días, y calidad del aire.
- Alertas meteorológicas estimadas para las próximas 48 horas.
- Unidades métricas e imperiales y ciudades favoritas guardadas localmente.
- Instalación como PWA y caché de los archivos de la aplicación para uso sin conexión.
- Notificaciones opcionales mientras la aplicación está abierta o en segundo plano.

Las alertas son estimaciones, no avisos oficiales. Las consultas meteorológicas se hacen desde el navegador a Open-Meteo. No se requiere clave API.

## Estructura

| Ruta | Descripción |
| --- | --- |
| `index.html` | Página principal, interfaz y política CSP de la aplicación. |
| `privacidad.html` | Aviso de privacidad y limitaciones de las alertas. |
| `css/app.css` | Estilos y diseño adaptable. |
| `js/app.js` | Búsqueda, consultas meteorológicas, preferencias, alertas y registro del service worker. |
| `sw.js` | Caché offline de recursos propios y gestión de clics en notificaciones. |
| `manifest.webmanifest` | Metadatos de instalación, iconos y capturas de la PWA. |
| `icons/` | Iconos de la aplicación y favicon. |
| `screenshots/` | Capturas utilizadas en el manifiesto de la PWA. |
| `_headers` | Cabeceras HTTP para Netlify y Cloudflare Pages. |
| `netlify.toml` | Configuración de publicación estática en Netlify. |
| `vercel.json` | Cabeceras HTTP para Vercel. |

## Desarrollo local

No hay paso de compilación ni gestor de paquetes. Sirve la carpeta raíz con un servidor HTTP; por ejemplo, con Python:

```powershell
py -m http.server 8080
```

Abre <http://localhost:8080>. No abras `index.html` directamente como archivo: las funciones PWA necesitan un origen seguro (`localhost` o HTTPS). Para probar cambios de la caché, sube el valor `VERSION` de `sw.js` antes de publicar.

## Publicación

Publica la carpeta raíz del proyecto (donde está `index.html`). No hay comando de build ni directorio de salida separado.

### Netlify

- **Desde GitHub:** importa el repositorio en Netlify. La configuración de [`netlify.toml`](netlify.toml) publica `.` sin comando de build; `_headers` configura las cabeceras.
- **CLI:** desde la raíz, ejecuta `npx netlify deploy --prod --dir=.`. La primera vez, completa el inicio de sesión y vincula o crea el sitio cuando la CLI lo solicite.
- **Arrastrar y soltar:** publica la carpeta del proyecto desde el panel de Netlify.

### Vercel

- **Desde GitHub:** importa el repositorio en Vercel. Selecciona **Other** como framework si lo solicita; deja vacío el comando de build y publica desde la raíz. `vercel.json` ya define las cabeceras.
- **CLI:** ejecuta `npx vercel --prod` desde la raíz y sigue las indicaciones para iniciar sesión y enlazar o crear el proyecto.

Ambas plataformas proporcionan HTTPS. Comprueba en el sitio publicado la búsqueda, los iconos, `privacidad.html` y la instalación de la PWA. Las notificaciones y la geolocalización dependen también del navegador y de los permisos concedidos.

## Git y ramas

El directorio original no incluía historial Git; este es el punto de partida versionado del proyecto. El flujo de trabajo usa estas ramas:

- `main`: versión estable conectada al despliegue de producción.
- `develop`: integración de cambios antes de publicarlos en `main`.

Después de crear un repositorio vacío en GitHub, conecta el remoto y publica las ramas locales:

```powershell
git remote add origin https://github.com/USUARIO/REPOSITORIO.git
git push -u origin main
git push -u origin develop
```

Usa `main` para las versiones listas para publicar y `develop` para integrar trabajo en curso. Puedes conectar Netlify o Vercel a `main` para publicar los cambios de producción.

## Consideraciones

- **Datos y licencia:** Open-Meteo ofrece datos bajo condiciones que pueden variar según el uso. Verifica los términos y precios actuales, especialmente antes de un uso comercial: <https://open-meteo.com/en/pricing>.
- **Privacidad y obligaciones legales:** `privacidad.html` describe el comportamiento actual de la app; revisa y completa la información de contacto y los requisitos legales antes de un lanzamiento comercial.
- **Notificaciones:** no hay un servidor push incluido; no se garantiza la entrega cuando la app está cerrada.
- **Cambios previos:** al no existir historial Git en la carpeta original, no es posible reconstruir de forma fiable una lista de cambios anteriores. Registra los cambios nuevos en commits y pull requests.
