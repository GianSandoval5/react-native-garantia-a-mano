<!-- mobile-factory:hero -->
<div align="center">
  <h1>Garantía a Mano</h1>
  <p><strong>Tu evidencia, lista cuando importa.</strong></p>
  <p>Expedientes claros para preparar y seguir reclamos de garantía con React Native y MobileLab SQLite.</p>
  <p>
    <a href="https://github.com/GianSandoval5/react-native-garantia-a-mano/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/GianSandoval5/react-native-garantia-a-mano/actions/workflows/ci.yml/badge.svg?branch=main"></a>
    <a href="https://reactnative.dev/"><img alt="React Native 0.88.1" src="https://img.shields.io/badge/React_Native-0.88.1-61DAFB?logo=react"></a>
    <a href="https://expo.dev/"><img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo"></a>
    <a href="https://github.com/GianSandoval5/MobileLab"><img alt="MobileLab 1.1.0" src="https://img.shields.io/badge/MobileLab-1.1.0-276C67"></a>
    <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/license-MIT-D99035"></a>
  </p>
  <p><a href="#problema">Problema</a> · <a href="#funcionalidades">Funciones</a> · <a href="#instalación-desde-cero">Inicio</a> · <a href="#mobilelab-y-persistencia-sqlite">MobileLab</a> · <a href="#calidad-verificada">Pruebas</a> · <a href="#arquitectura">Arquitectura</a></p>
</div>

Garantía a Mano convierte recibos, constancias y conversaciones dispersas en un expediente breve: registra el producto, confirma la evidencia disponible, conserva cada contacto con el proveedor y guía el reclamo desde borrador hasta resolución.

> Todos los datos incluidos son **sintéticos y demostrativos**. La aplicación organiza información; no ofrece asesoría legal, no determina si una garantía procede y no sustituye los canales oficiales del proveedor o de protección al consumidor.

## Problema

Cuando un producto falla, encontrar el comprobante, recordar qué se prometió y reconstruir llamadas o correos consume tiempo. Una cronología incompleta también dificulta explicar el caso. La app propone un flujo local, pequeño y verificable para llegar al contacto con la documentación preparada.

## Funcionalidades

- Inicio adaptable con búsqueda visual, estados de carga, error, vacío y reintento.
- Alta validada de producto, categoría, vendedor, proveedor, problema y fin de cobertura.
- Lista de evidencia para comprobante, garantía y fotografías del producto.
- Bitácora de contactos con canal, fecha, compromiso y confirmación de respuesta.
- Flujo de estado: borrador → preparado → enviado → resuelto.
- Resumen de expedientes, cobertura próxima, evidencia y contactos pendientes.
- Etiquetas accesibles, mensajes claros y áreas táctiles amplias.

## Pantallas

Incluye seis vistas funcionales: expedientes, nuevo producto, detalle, nueva evidencia, nuevo contacto y resumen. La pieza de lanzamiento de [`docs/media`](docs/media) representa estas funciones; es material promocional, no una captura de emulador.

## Stack y versiones

| Componente | Versión / función |
| --- | --- |
| Expo | SDK 58 (`~58.1.1`) |
| React Native | 0.88.1 |
| React | 19.3.0 |
| TypeScript | 6.0.x |
| MobileLab | 1.1.0, Data API local con SQLite |
| Jest + Testing Library | reglas, DTO, HTTP, estado y componentes |

Requisitos: Node.js 22 o posterior, npm, Python 3, Android Studio o Expo Go compatible y el binario de MobileLab 1.1.0.

## Instalación desde cero

```bash
git clone https://github.com/GianSandoval5/react-native-garantia-a-mano.git
cd react-native-garantia-a-mano
npm ci
```

Descarga MobileLab 1.1.0 desde sus [releases oficiales](https://github.com/GianSandoval5/MobileLab/releases), verifica el SHA-256 publicado para tu plataforma, instala el ejecutable en `PATH` y, desde la raíz del proyecto, inicia el sandbox:

```bash
mobilelab start --headless
```

En otra terminal:

```bash
npm start
```

## MobileLab y persistencia SQLite

[MobileLab](https://github.com/GianSandoval5/MobileLab) es el proveedor de datos de **desarrollo y CI**. No es un servicio alojado, no requiere cuenta y su proceso local debe estar en ejecución. [`mobilelab/data.yaml`](mobilelab/data.yaml) declara el recurso `/api/warranties`; el primer arranque aplica las semillas sintéticas y los siguientes conservan cambios en SQLite.

| Entorno | URL base sugerida |
| --- | --- |
| Android Emulator | `http://10.0.2.2:4566` |
| iOS Simulator | `http://127.0.0.1:4566` |
| Web / escritorio | `http://127.0.0.1:4566` |
| Dispositivo físico | `http://IP_DE_TU_EQUIPO:4566` |

La URL es configurable y no debe contener secretos:

```bash
EXPO_PUBLIC_MOBILELAB_URL=http://192.168.1.20:4566 npm start
```

El adaptador usa HTTP normal y las rutas declaradas por el proyecto:

```text
GET    /api/warranties
PUT    /api/warranties/:id
DELETE /api/warranties/:id
```

Los SDK de eventos de MobileLab son opcionales y no son clientes de base de datos. Los archivos `*.db`, `*.db-*`, `.state.json`, claves y datos reales están excluidos. Esta prueba crea un entorno temporal, ejecuta CRUD con el adaptador TypeScript, reinicia MobileLab, comprueba persistencia y elimina el registro:

```bash
MOBILELAB_BIN=/ruta/a/mobilelab python3 scripts/verify_mobilelab.py
```

## Calidad verificada

```bash
npm run format:check
npm run typecheck
npm test -- --coverage --runInBand
npm run export:android
python3 scripts/verify_mobilelab.py
```

La exportación Android produce un **bundle JavaScript y recursos de Expo**, no un APK. GitHub Actions repite formato, tipos, compatibilidad Expo, Jest con cobertura, auditoría, licencias, exportación Android e integración real aislada con MobileLab.

## Arquitectura

```text
src/features/warranties/
├── domain/        # entidad, reglas y contrato WarrantyRepository
├── data/          # DTO y adaptador HTTP inyectable de MobileLab
└── presentation/  # store y seis vistas
```

`WarrantyCaseStore` recibe un `WarrantyRepository`; `MobileLabWarrantyRepository` recibe además un cliente `fetch` inyectable. Así, dominio y estado se prueban sin red y el adaptador HTTP se prueba con respuestas simuladas. Consulta la [guía de integración remota](docs/integracion-remota.md).

## Límites reales

- No almacena archivos, fotos ni recibos: registra su existencia y la cronología del caso.
- No incluye cuentas, sincronización multiusuario, recordatorios ni cifrado de extremo a extremo.
- No valida cobertura ni interpreta condiciones legales.
- MobileLab es un sandbox local; una app distribuida no debe depender de ese proceso.

## Sustituir el sandbox por producción

Conserva `WarrantyRepository` e implementa otro adaptador con autenticación de corta duración, autorización por expediente, TLS, almacenamiento seguro de archivos, validación de esquema, paginación, auditoría y control de concurrencia. Inyéctalo en `App.tsx` y ejecuta las mismas pruebas de contrato. No guardes tokens en `EXPO_PUBLIC_*`: esos valores forman parte del bundle cliente.

## Hoja de ruta

- Edición y archivado con historial de cambios.
- Recordatorios locales configurables por fin de cobertura.
- Adjuntos cifrados mediante un backend productivo.
- Exportación accesible del expediente para compartirlo voluntariamente.

## Comunidad y autor

Creado por **Gian Sandoval — Arquitecto Mobile**.

- GitHub: https://github.com/GianSandoval5
- LinkedIn: https://www.linkedin.com/in/giansandoval/
- Web: https://giansandoval.com

Si Garantía a Mano te resulta útil, te invito amablemente a dejar una ⭐. Consulta [`CONTRIBUTING.md`](CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) y [`SECURITY.md`](SECURITY.md).

## Licencia y terceros

El código original se publica bajo [MIT](LICENSE). Dependencias, marcas y herramientas conservan sus licencias; consulta [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).


## Conecta con Gian Sandoval

Si este proyecto te sirve, deja una ⭐ en el repositorio para apoyar la serie de proyectos abiertos.

- GitHub: https://github.com/GianSandoval5
- LinkedIn: https://www.linkedin.com/in/giansandoval/
- Web: https://giansandoval.com

**Gian Sandoval — Arquitecto Mobile**
