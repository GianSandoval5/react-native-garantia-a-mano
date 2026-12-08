# Sustitución del sandbox por un backend remoto

MobileLab 1.1.0 es deliberadamente local. Para producción, implementa `WarrantyRepository` en un módulo independiente y conserva el dominio sin dependencias HTTP.

## Contrato mínimo

- `list(): Promise<WarrantyCase[]>`
- `save(value): Promise<WarrantyCase>`
- `remove(id): Promise<void>`

El adaptador remoto debe añadir autenticación de corta duración, autorización por expediente, TLS, validación de esquema, paginación, auditoría, carga cifrada de adjuntos y una estrategia de versión o ETag que evite sobrescrituras concurrentes. No guardes secretos en `EXPO_PUBLIC_*`: todo valor con ese prefijo queda incluido en el bundle cliente.

En `App.tsx`, sustituye únicamente la construcción de `MobileLabWarrantyRepository`; sigue inyectando el contrato en `WarrantyCaseStore`. Ejecuta pruebas de contrato contra un entorno desechable y conserva las pruebas unitarias con HTTP simulado. La app actual no afirma que exista un backend remoto conectado.
