# Instrucciones para Importar Datos de Billing a Producción

## Resumen
Se han generado **873 registros** de billing histórico distribuidos en 3 archivos SQL:

- `billing_import_august.sql` - 276 registros de Agosto 2025
- `billing_import_september.sql` - 282 registros de Septiembre 2025  
- `billing_import_october.sql` - 315 registros de Octubre 2025

## Archivos Generados

Todos los archivos SQL están en el directorio raíz del proyecto:
- ✅ `billing_import_august.sql`
- ✅ `billing_import_september.sql`
- ✅ `billing_import_october.sql`

## Pasos para Importar a Producción

### 1. Revisar los Archivos SQL

Antes de importar, revisa los archivos para asegurarte de que los datos son correctos:

```bash
# Ver las primeras líneas de cada archivo
head -50 billing_import_august.sql
head -50 billing_import_september.sql
head -50 billing_import_october.sql
```

### 2. Hacer Backup de la Base de Datos de Producción

**IMPORTANTE**: Antes de hacer cualquier importación, haz un backup de tu base de datos:

```bash
# Desde la interfaz de Replit:
# 1. Ve a la pestaña "Database"
# 2. Haz clic en "Backup" para crear un snapshot de producción
```

### 3. Conectar a la Base de Datos de Producción

En Replit, puedes conectarte a la base de datos de producción de dos formas:

#### Opción A: Desde la Consola de Replit

1. Ve a la pestaña "Database" en Replit
2. Haz clic en "Console" para abrir la consola SQL de producción
3. Copia y pega el contenido de cada archivo SQL uno por uno

#### Opción B: Usando psql (si tienes acceso directo)

Si tienes acceso al URL de la base de datos de producción:

```bash
# Importar Agosto
psql "$PRODUCTION_DATABASE_URL" < billing_import_august.sql

# Importar Septiembre
psql "$PRODUCTION_DATABASE_URL" < billing_import_september.sql

# Importar Octubre
psql "$PRODUCTION_DATABASE_URL" < billing_import_october.sql
```

### 4. Verificar la Importación

Después de importar, verifica que los datos se cargaron correctamente:

```sql
-- Contar registros por mes
SELECT 
  month_year, 
  COUNT(*) as total_records,
  COUNT(*) FILTER (WHERE status = 'collected') as collected,
  COUNT(*) FILTER (WHERE status = 'pending') as pending
FROM cash_pay
WHERE month_year IN ('2025-08', '2025-09', '2025-10')
GROUP BY month_year
ORDER BY month_year;

-- Ver algunos registros de ejemplo
SELECT 
  appointment_date,
  patient_id,
  provider,
  copay,
  deductible,
  coinsurance,
  status,
  notes
FROM cash_pay
WHERE month_year = '2025-09'
LIMIT 10;
```

Deberías ver aproximadamente:
- `2025-08`: 276 registros
- `2025-09`: 282 registros
- `2025-10`: 315 registros

### 5. Verificar en la Aplicación

1. Inicia sesión en la aplicación con un usuario que tenga rol `manager`, `admin`, o `front_desk`
2. Ve al módulo **Billing** en el menú lateral
3. Verifica que puedas ver los registros históricos de Agosto, Septiembre y Octubre

## Notas Importantes

### Mapeo de Estados (Status)
Los estados del CSV se mapearon así:
- `COLLECTED` → `collected`
- `TO COLLECT` → `pending`
- `REFUNDED` → `refunded`
- Cualquier otro → `pending`

### Campos Procesados
Cada registro incluye:
- ✅ Fecha de la cita
- ✅ ID del paciente
- ✅ Tipo de cita
- ✅ Proveedor
- ✅ Seguro
- ✅ Montos (copay, deductible, coinsurance)
- ✅ Allowance (siempre $150)
- ✅ Balance calculado
- ✅ Mes/año para agrupación
- ✅ Iniciales de quien procesó
- ✅ Notas del caso
- ✅ Estado (collected/pending/refunded)
- ✅ Número de claim (cuando aplica)

### Duplicados
El script NO verifica duplicados. Si ejecutas los archivos SQL múltiples veces, se crearán registros duplicados. 

Para evitar duplicados, puedes agregar esta verificación antes de importar:

```sql
-- Verificar si ya existen registros para estos meses
SELECT COUNT(*) FROM cash_pay 
WHERE month_year IN ('2025-08', '2025-09', '2025-10');

-- Si el resultado es > 0, ya hay datos importados
```

## Troubleshooting

### Error: "relation cash_pay does not exist"
La tabla no existe en producción. Necesitas ejecutar las migraciones primero:
```bash
npm run db:push
```

### Error: "duplicate key value"
Ya existe un registro con ese ID. Revisa si ya importaste los datos previamente.

### Error de tipo de dato
Verifica que la estructura de la tabla `cash_pay` en producción coincida con el schema en `shared/schema.ts`.

## Contacto de Soporte

Si tienes problemas durante la importación, contacta al equipo de desarrollo con:
1. El mensaje de error completo
2. El archivo SQL que estabas intentando importar
3. Captura de pantalla del error
