# PharmDispense - Manuales de Usuario por Rol

## Índice
1. [Front Desk (Recepción)](#1-front-desk-recepción)
2. [Nurse (Enfermera/o)](#2-nurse-enfermerao)
3. [Care Manager (Gerente de Cuidado)](#3-care-manager-gerente-de-cuidado)
4. [Pharmacy (Farmacia)](#4-pharmacy-farmacia)
5. [Manager/Admin (Gerente/Administrador)](#5-manageradmin-gerenteadministrador)

---

## 1. Front Desk (Recepción)

### Descripción del Rol
El personal de Front Desk es el primer punto de contacto con los pacientes. Su función principal es coordinar citas y gestionar la comunicación inicial sobre las órdenes de medicamentos preparadas.

### Credenciales de Acceso
- **Usuario de ejemplo**: mmuriel
- **Contraseña**: Bliss2901

### Capacidades y Permisos

#### ✅ Qué SÍ puede hacer:
- **Ver órdenes "Prepared" (Listas para Programar)**: Solo puede ver medicamentos que ya han sido preparados por farmacia
- **Asignar Citas**: Puede programar citas para que los pacientes recojan sus medicamentos
- **Agregar Comentarios**: Puede añadir notas sobre interacciones con pacientes o información relevante
- **Ver Dashboard**: Acceso al panel principal con estadísticas y alertas de inyecciones

#### ❌ Qué NO puede hacer:
- Editar información de seguros
- Establecer fechas de dispensación
- Escanear o agregar códigos NDC
- Dispensar medicamentos
- Ver registros de auditoría
- Gestionar usuarios

### Flujos de Trabajo Principales

#### A. Programar una Cita para Recogida de Medicamento
1. Ingresar al Dashboard
2. Localizar la orden del paciente en estado "Ready to Schedule" (verde)
3. Hacer clic en el botón de menú (⋮) al lado de la orden
4. Seleccionar "Set Appointment"
5. Elegir fecha y hora de la cita
6. Guardar la cita
7. La orden mostrará la fecha de cita asignada

#### B. Agregar Comentarios sobre un Paciente
1. Localizar la orden del paciente en el Dashboard
2. Hacer clic en el botón de menú (⋮)
3. Seleccionar "Add Comment"
4. Escribir el comentario (ej: "Paciente llamó confirmando asistencia")
5. Guardar el comentario
6. El estado de la orden mostrará un indicador rojo señalando que hay comentarios

#### C. Ver Detalles de una Orden
1. Hacer clic en el botón "Details" de cualquier orden
2. Revisar información completa:
   - Información del paciente
   - Medicamento prescrito
   - NDC asignado
   - Fechas relevantes
   - Comentarios existentes

### Alertas y Notificaciones
- **Badge Azul "Injection Due Soon"**: El paciente tiene una inyección programada próximamente (dentro de 30 días)
- **Badge Rojo "Missed Injection"**: El paciente no se presentó a una inyección programada
- Estas alertas le ayudan a priorizar qué pacientes contactar

### Páginas Accesibles
- **Dashboard**: Visualización de órdenes preparadas
- **Injection Schedules**: Ver programación de inyecciones (solo visualización)
- **Profile**: Gestionar su perfil personal

---

## 2. Nurse (Enfermera/o)

### Descripción del Rol
Las enfermeras son responsables de administrar las inyecciones a los pacientes y gestionar el proceso de dispensación física de medicamentos inyectables como Apretude y Cabenuva.

### Credenciales de Acceso
- **Usuario de ejemplo**: (Crear según necesidad)
- **Contraseña**: Bliss2901

### Capacidades y Permisos

#### ✅ Qué SÍ puede hacer:
- **Ver órdenes "Prepared" y "Dispensed"**: Puede ver medicamentos preparados y ya dispensados
- **Agregar Comentarios**: Puede documentar observaciones sobre pacientes o administración
- **Establecer Fechas de Dispensación**: Puede programar cuándo se dispensará el medicamento
- **Check-In de Pacientes**: Puede marcar cuando un paciente llega para su inyección programada
- **Marcar Inyecciones como Administradas**: Puede completar el registro después de administrar una inyección
- **Ver y Gestionar Injection Schedules**: Acceso completo a la página de programación de inyecciones

#### ❌ Qué NO puede hacer:
- Asignar citas iniciales
- Editar información de seguros
- Escanear o agregar códigos NDC
- Dispensar medicamentos que no sean inyecciones programadas
- Ver registros de auditoría
- Gestionar usuarios

### Flujos de Trabajo Principales

#### A. Check-In de Paciente para Inyección Programada
1. Ir a la página **Injection Schedules**
2. En la sección "Upcoming Injections", localizar al paciente
3. Verificar que el paciente se ha presentado
4. Hacer clic en el botón **"Check In"**
5. El sistema registrará la hora de check-in automáticamente
6. El botón cambiará a "Mark as Administered"

#### B. Administrar una Inyección
1. **Después del check-in**, preparar el medicamento según protocolo
2. Administrar la inyección al paciente
3. En la página Injection Schedules, hacer clic en **"Mark as Administered"**
4. (Opcional) Agregar notas sobre la administración si es necesario
5. Confirmar la acción
6. El sistema automáticamente:
   - Marca la inyección como completada
   - Programa la siguiente inyección según el protocolo (Día 30 o 60)
   - Genera notificaciones futuras

#### C. Gestionar Inyecciones Perdidas (Missed Injections)
1. Revisar la sección "Missed Injections" en Injection Schedules
2. Contactar al paciente para reprogramar
3. Una vez el paciente se presente:
   - Hacer check-in
   - Administrar la inyección
   - Marcar como completada
4. El sistema calculará las nuevas fechas basándose en la fecha de administración real

#### D. Establecer Fecha de Dispensación
1. En el Dashboard, localizar una orden preparada
2. Hacer clic en el menú (⋮)
3. Seleccionar opción de fecha de dispensación
4. Asignar la fecha programada
5. Guardar

### Protocolo de Inyecciones
- **Primera Inyección (Día 0)**: Fecha de inicio del tratamiento
- **Segunda Inyección (Día 30)**: 30 días después de la primera
- **Inyecciones Subsiguientes**: Cada 60 días después de la segunda

### Notificaciones que Recibirá
- Recordatorio 7 días antes de inyección programada
- Recordatorio el día de la inyección
- Alerta cuando un paciente no se presenta (no-show)

### Páginas Accesibles
- **Dashboard**: Ver órdenes preparadas y dispensadas
- **Injection Schedules**: Gestión completa de programación
- **Profile**: Gestionar perfil personal

---

## 3. Care Manager (Gerente de Cuidado)

### Descripción del Rol
Los Care Managers se especializan en el cuidado de pacientes sin seguro o con el programa BLISS CARES. Son responsables de coordinar el acceso a medicamentos y gestionar información de seguros para poblaciones vulnerables.

### Credenciales de Acceso
- **Usuario de ejemplo**: Mavenancio
- **Contraseña**: Bliss2901

### Capacidades y Permisos

#### ✅ Qué SÍ puede hacer:
- **Ver Pacientes Sin Seguro**: Filtrado especial para pacientes con "BLISS CARES PROGRAM" o sin seguro
- **Asignar Citas**: Puede programar citas para pacientes
- **Agregar Comentarios**: Documentar interacciones y seguimiento de casos
- **Editar Información de Seguros**: Puede actualizar seguros primarios y secundarios
- **Check-In de Pacientes**: Puede marcar cuando pacientes llegan para inyecciones
- **Marcar Inyecciones como Administradas**: Puede completar registros de inyección
- **Gestionar Injection Schedules**: Acceso completo a programación de inyecciones

#### ❌ Qué NO puede hacer:
- Establecer fechas de dispensación
- Escanear o agregar códigos NDC
- Dispensar medicamentos
- Ver registros de auditoría
- Gestionar usuarios

### Flujos de Trabajo Principales

#### A. Gestionar Pacientes del Programa BLISS CARES
1. Acceder al Dashboard
2. El sistema automáticamente filtra para mostrar solo pacientes:
   - Sin seguro
   - Con "BLISS CARES PROGRAM" como seguro primario
3. Revisar lista de pacientes asignados
4. Priorizar según badges de inyecciones (azul/rojo)

#### B. Actualizar Información de Seguros
1. Localizar la orden del paciente
2. Hacer clic en el menú (⋮)
3. Seleccionar **"Edit Insurance"**
4. Actualizar campos:
   - **Seguro Primario**: Ingresar nuevo seguro principal
   - **Seguro Secundario**: Ingresar seguro adicional si aplica
5. Guardar cambios
6. El sistema actualizará la visualización automáticamente

**Nota sobre Seguros**:
- "BLISS CARES PROGRAM" se muestra tal cual (indica sin seguro)
- "SLIDING FEE SCHEDULE" se oculta y muestra el seguro secundario en su lugar

#### C. Coordinar Citas para Pacientes Sin Seguro
1. Identificar pacientes que necesitan programación
2. Contactar al paciente para confirmar disponibilidad
3. Asignar cita usando el botón de menú
4. Agregar comentario documentando la coordinación
5. Hacer seguimiento el día de la cita

#### D. Gestionar Inyecciones de Pacientes Asignados
1. Ir a **Injection Schedules**
2. Verificar "Upcoming Injections" y "Missed Injections"
3. Para pacientes que llegan:
   - Hacer **Check-In**
   - Esperar que enfermera administre
   - **Marcar como Administrada** con notas si necesario
4. Para inyecciones perdidas:
   - Contactar al paciente
   - Reprogramar según necesidad
   - Documentar con comentarios

#### E. Agregar Comentarios de Seguimiento
1. Usar comentarios para documentar:
   - Llamadas telefónicas realizadas
   - Barreras de acceso identificadas
   - Coordinación con servicios sociales
   - Cambios en situación de seguro
2. Los comentarios son visibles para todo el equipo clínico

### Mejores Prácticas
- Revisar diariamente badges rojos (missed injections) para intervención inmediata
- Documentar todos los contactos con pacientes
- Actualizar información de seguros tan pronto se obtenga
- Coordinar con farmacia sobre disponibilidad de medicamentos

### Páginas Accesibles
- **Dashboard**: Vista filtrada de pacientes sin seguro
- **Injection Schedules**: Gestión completa de programación
- **Profile**: Gestionar perfil personal

---

## 4. Pharmacy (Farmacia)

### Descripción del Rol
El personal de farmacia es el núcleo operativo del sistema, responsable de la verificación, preparación y dispensación de todos los medicamentos. Tienen el nivel más alto de acceso operativo.

### Credenciales de Acceso
- **Usuario de ejemplo**: Bmorales
- **Contraseña**: Bliss2901

### Capacidades y Permisos

#### ✅ Qué SÍ puede hacer:
- **Ver Todas las Órdenes Operativas**: "Pending", "In Process", "Prepared", "Dispensed"
- **Sincronizar con Snowflake**: Importar órdenes desde el sistema externo
- **Asignar Citas**: Programar citas de recogida
- **Agregar Comentarios**: Documentar cualquier observación
- **Editar Seguros**: Actualizar información de seguros cuando sea necesario
- **Establecer Fechas de Dispensación**: Programar cuándo se dispensarán medicamentos
- **Escanear y Verificar NDC**: Confirmar códigos NDC mediante escaneo o entrada manual
- **Dispensar Medicamentos**: Completar el proceso de dispensación
- **Gestionar Inventario**: Ver y reponer stock de medicamentos
- **Ver Reportes**: Acceso a reportes de medicamentos dispensados

#### ❌ Qué NO puede hacer:
- Ver registros de auditoría completos
- Gestionar usuarios del sistema

### Flujos de Trabajo Principales

#### A. Sincronización con Snowflake (Importar Órdenes)
1. Ir al Dashboard
2. Hacer clic en el botón **"Sync Snowflake"**
3. Esperar confirmación de sincronización
4. El sistema mostrará:
   - Número de órdenes sincronizadas
   - Medicamentos nuevos creados
   - Items de inventario generados
5. Las órdenes nuevas aparecerán en estado "Pending"

**Importante**: El sistema ahora usa UPSERT - puede sincronizar múltiples veces sin crear duplicados.

#### B. Procesar una Orden Pendiente (Pending)

**Paso 1: Verificar NDC**
1. Localizar orden en estado "Pending"
2. Hacer clic en **"Confirm"** (botón con ✓)
3. Opciones de verificación:
   
   **Opción A - Escaneo con Cámara**:
   - Se abrirá el escáner de código de barras
   - Apuntar cámara al código NDC del medicamento
   - El sistema verificará automáticamente
   - Si coincide: Orden pasa a "In Process"
   - Si no coincide: Mostrar error
   
   **Opción B - Entrada Manual**:
   - Ingresar código NDC manualmente
   - Agregar razón de entrada manual (ej: "Código dañado")
   - Confirmar
   - Sistema verifica contra NDC esperado

**Paso 2: Preparar Medicamento**
1. Una vez verificado NDC, la orden está en "In Process"
2. Preparar físicamente el medicamento:
   - Verificar cantidad
   - Etiquetar apropiadamente
   - Colocar en área de recogida
3. La orden automáticamente cambiará a "Prepared" (Ready to Schedule)

**Paso 3: Dispensar**
1. Cuando el paciente llegue a recoger
2. Hacer clic en **"Dispense"**
3. Confirmar identidad del paciente
4. Completar dispensación
5. Orden cambia a "Dispensed"

#### C. Gestionar Inventario

**Ver Inventario Actual**:
1. Ir a la página **Inventory**
2. Ver tabla con:
   - Medicamento
   - Ubicación en farmacia
   - Stock actual
   - Niveles mínimo y máximo
3. Alertas de stock bajo aparecen en rojo

**Reabastecer Stock**:
1. Hacer clic en **"Refill"** para el medicamento
2. Ingresar:
   - Cantidad a agregar
   - Razón (ej: "Pedido semanal", "Reposición de emergencia")
3. El sistema registra:
   - Quién realizó la reposición
   - Fecha y hora
   - Stock anterior y nuevo

**Ver Historial de Movimientos**:
1. Hacer clic en medicamento para expandir detalles
2. Ver historial completo de:
   - Reposiciones
   - Dispensaciones
   - Ajustes
   - Usuario responsable de cada movimiento

#### D. Agregar Medicamentos Nuevos con NDC

**Cuando llega un medicamento nuevo**:
1. Verificar si ya existe en el sistema
2. Si no existe, durante la primera sincronización:
   - El sistema asignará NDC automáticamente si es medicamento conocido
   - Para medicamentos desconocidos, generará NDC consistente usando hash
3. Verificar que el NDC generado coincida con el del producto físico
4. Si no coincide, contactar a Manager para corrección

#### E. Generar Reportes

**Reporte de Medicamentos Dispensados**:
1. Ir a **Reports** > **Dispensed Medications**
2. Seleccionar rango de fechas (opcional)
3. Ver métricas:
   - Total dispensado por medicamento
   - Pacientes servidos
   - Última fecha de dispensación
   - Promedio por paciente

**Historial de Paciente Específico**:
1. Ir a **Reports** > **Patient Medication History**
2. Ingresar ID del paciente
3. Ver historial completo de medicamentos recibidos

#### F. Editar Información de Seguros (cuando sea necesario)
1. Si detecta error en seguro durante verificación
2. Usar menú para "Edit Insurance"
3. Actualizar información correcta
4. Documentar cambio en comentarios

### Mejores Prácticas de Farmacia

**Verificación de NDC**:
- Siempre verificar códigos NDC antes de dispensar
- Usar escaneo cuando sea posible para mayor precisión
- Documentar razones de entrada manual
- Reportar códigos dañados o ilegibles

**Gestión de Inventario**:
- Revisar niveles de stock diariamente
- Reabastecer antes de llegar a mínimos
- Documentar todas las reposiciones con razones claras
- Reportar discrepancias inmediatamente

**Control de Calidad**:
- Verificar fechas de expiración durante dispensación
- Mantener medicamentos organizados por ubicación
- Actualizar sistema inmediatamente después de dispensar
- Documentar cualquier problema o irregularidad en comentarios

### Páginas Accesibles
- **Dashboard**: Vista completa de todas las órdenes operativas
- **Inventory**: Gestión completa de inventario
- **Reports**: Acceso a reportes operativos
- **Injection Schedules**: Ver programación (solo lectura)
- **Profile**: Gestionar perfil personal

---

## 5. Manager/Admin (Gerente/Administrador)

### Descripción del Rol
Managers y Admins tienen acceso completo al sistema. Son responsables de supervisión, auditoría, gestión de usuarios y resolución de problemas de alto nivel.

### Credenciales de Acceso
- **Manager de ejemplo**: Mvargas
- **Admin de ejemplo**: jgonzalez
- **Contraseña**: Bliss2901

### Capacidades y Permisos

#### ✅ Acceso Completo - Todo lo que pueden hacer:
- **Ver TODAS las Órdenes**: Sin restricciones de estado o filtros
- **Sincronizar con Snowflake**: Gestionar importación de órdenes
- **Asignar Citas**: Programar citas para pacientes
- **Agregar Comentarios**: Documentar cualquier información
- **Editar Seguros**: Actualizar información de seguros
- **Establecer Fechas de Dispensación**: Programar dispensaciones
- **Escanear y Verificar NDC**: Confirmar códigos NDC
- **Dispensar Medicamentos**: Completar dispensaciones
- **Ver Registros de Auditoría**: Acceso completo a audit logs
- **Gestionar Usuarios**: Crear, editar, y eliminar usuarios del sistema
- **Gestionar Inventario**: Control total del inventario
- **Ver Todos los Reportes**: Acceso a analytics completos
- **Gestionar Injection Schedules**: Control total de programación

### Flujos de Trabajo Principales

#### A. Gestión de Usuarios

**Crear Nuevo Usuario**:
1. Ir a la página **Users** (solo visible para Manager/Admin)
2. Hacer clic en **"Add User"**
3. Ingresar información:
   - Nombre completo
   - Username (único)
   - Email
   - Contraseña temporal
   - **Rol**: Seleccionar entre:
     - Front Desk
     - Nurse
     - Care Manager
     - Pharmacy
     - Manager
     - Admin
4. Guardar usuario
5. Informar credenciales al nuevo empleado

**Modificar Roles de Usuario**:
1. Localizar usuario en lista
2. Hacer clic en **"Edit"**
3. Cambiar rol según necesidad
4. Los permisos se actualizan automáticamente

**Desactivar/Eliminar Usuario**:
1. Localizar usuario
2. Opción de desactivar o eliminar
3. Confirmar acción
4. Usuario pierde acceso inmediatamente

#### B. Revisar Audit Logs (Registros de Auditoría)

**Acceso a Logs**:
1. Ir a **Audit Logs**
2. Ver registro completo de:
   - Todas las dispensaciones
   - Cambios de estado de órdenes
   - Escaneos de NDC
   - Modificaciones de información
   - Acciones de usuarios

**Filtrar y Buscar**:
1. Filtrar por:
   - Tipo de acción
   - Usuario que realizó la acción
   - Rango de fechas
   - Paciente específico
   - Medicamento específico

**Investigar Irregularidades**:
1. Identificar patrón sospechoso en logs
2. Rastrear todas las acciones relacionadas
3. Identificar usuario responsable
4. Tomar acción correctiva según políticas

#### C. Supervisión de Operaciones Diarias

**Dashboard de Supervisión**:
1. Vista de TODAS las órdenes (no filtradas)
2. Revisar métricas en tiempo real:
   - Órdenes pendientes de procesamiento
   - Órdenes en proceso
   - Órdenes preparadas sin programar
   - Órdenes dispensadas hoy

**Monitorear Injection Schedules**:
1. Revisar "Upcoming Injections"
2. Asegurar que enfermeras estén cumpliendo check-ins
3. Monitorear "Missed Injections"
4. Intervenir en casos de múltiples faltas

**Revisar Notificaciones del Sistema**:
1. Ver resumen de notificaciones
2. Asegurar que se estén generando apropiadamente
3. Verificar que equipos clínicos estén respondiendo

#### D. Gestión Avanzada de Inventario

**Análisis de Inventario**:
1. Revisar reportes de medicamentos dispensados
2. Identificar patrones de uso
3. Ajustar niveles mínimos/máximos según demanda
4. Planificar pedidos futuros

**Resolver Discrepancias**:
1. Investigar diferencias entre stock físico y sistema
2. Revisar audit logs de movimientos
3. Hacer ajustes de inventario si necesario
4. Documentar resolución

#### E. Sincronización y Gestión de Datos Externos

**Supervisar Sincronización con Snowflake**:
1. Ejecutar sincronización según calendario
2. Verificar que no haya errores
3. Revisar órdenes nuevas importadas
4. Asegurar que NDCs estén asignados correctamente

**Resolver Problemas de Sincronización**:
1. Si sincronización falla, revisar logs
2. Verificar conectividad con Snowflake
3. Validar credenciales si es necesario
4. Re-ejecutar sincronización

**Nota**: El sistema ahora usa UPSERT inteligente - puede sincronizar múltiples veces sin crear duplicados.

#### F. Generación y Análisis de Reportes

**Reportes Disponibles**:
1. **Dispensed Medications**: Métricas de medicamentos dispensados
2. **Patient History**: Historial completo por paciente
3. **Inventory Movements**: Movimientos de stock
4. **NDC Statistics**: Estadísticas de asignación de NDC
5. **Audit Logs**: Registro completo de auditoría

**Análisis de Tendencias**:
1. Exportar datos de reportes
2. Analizar patrones de dispensación
3. Identificar mejoras de proceso
4. Planificar recursos según demanda

#### G. Resolución de Problemas Escalados

**Manejo de Casos Complejos**:
1. Revisar caso escalado por otro rol
2. Examinar audit logs completos
3. Verificar con todas las partes involucradas
4. Tomar decisión final sobre resolución
5. Documentar en comentarios del sistema

**Corrección de Errores de Datos**:
1. Identificar error en información de paciente/orden
2. Verificar información correcta
3. Hacer corrección directamente
4. Documentar razón del cambio en comentarios
5. Notificar a equipo relevante

### Responsabilidades Administrativas

**Diarias**:
- Revisar dashboard general
- Verificar que todos los equipos estén trabajando
- Monitorear injection schedules
- Revisar alertas y notificaciones críticas

**Semanales**:
- Generar reportes de dispensación
- Revisar niveles de inventario
- Analizar audit logs para irregularidades
- Reunión con equipo sobre métricas

**Mensuales**:
- Análisis completo de reportes
- Evaluación de eficiencia de procesos
- Planificación de inventario
- Revisión de accesos de usuarios

### Mejores Prácticas de Gestión

**Seguridad y Compliance**:
- Revisar audit logs regularmente
- Asegurar que usuarios tengan solo permisos necesarios
- Cambiar contraseñas de usuarios que salen
- Documentar todas las decisiones administrativas

**Gestión de Equipo**:
- Capacitar nuevos usuarios en sus roles
- Proveer acceso apropiado según función
- Monitorear desempeño a través de metrics
- Intervenir cuando vea ineficiencias

**Optimización de Operaciones**:
- Identificar cuellos de botella en workflows
- Ajustar procesos según feedback
- Mantener niveles óptimos de inventario
- Asegurar sincronización regular con Snowflake

### Páginas Accesibles
- **Dashboard**: Vista completa sin restricciones
- **Users**: Gestión de usuarios (exclusivo Manager/Admin)
- **Audit Logs**: Registro completo de auditoría
- **Inventory**: Control total de inventario
- **Reports**: Todos los reportes disponibles
- **Injection Schedules**: Control total de programación
- **Profile**: Gestionar perfil personal

---

## Guía de Badges y Alertas (Para Todos los Roles)

### Badges de Estado de Órdenes

- **PENDING** (Amarillo): Orden nueva, esperando procesamiento
- **IN_PROCESS** (Azul): NDC verificado, medicamento en preparación
- **Ready to Schedule** (Verde): Medicamento preparado, listo para agendar cita
- **DISPENSED** (Gris): Medicamento entregado al paciente

### Badges de Inyecciones (En Dashboard)

- **Injection Due Soon** (Azul): Paciente tiene inyección programada dentro de 30 días
- **Missed Injection** (Rojo): Paciente no se presentó a inyección programada

### Indicadores Especiales

- **Badge Rojo en Status**: Orden tiene comentarios importantes
- **Badge Verde en Status**: Orden tiene cita programada

---

## Información de Contacto y Soporte

Para problemas técnicos o preguntas sobre el sistema:
- Contactar a Manager o Admin
- Revisar este manual para procedimientos
- Documentar problemas en comentarios de órdenes

---

## Glosario de Términos

- **NDC (National Drug Code)**: Código único de identificación de medicamentos
- **Snowflake**: Sistema externo de donde se importan órdenes
- **Check-In**: Registrar llegada de paciente para inyección
- **BLISS CARES PROGRAM**: Programa de asistencia para pacientes sin seguro
- **Audit Log**: Registro de todas las acciones en el sistema
- **UPSERT**: Actualizar si existe, insertar si no existe (evita duplicados)

---

**Última actualización**: October 2025
**Versión del Sistema**: PharmDispense v1.0
