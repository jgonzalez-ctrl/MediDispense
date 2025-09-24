// Translation system for PharmDispense
export const translations = {
  en: {
    // Navigation
    nav: {
      dashboard: "Dashboard",
      orders: "Active Orders", 
      scan: "Scan NDC",
      inventory: "Inventory",
      patients: "Patients",
      reports: "Reports",
      settings: "Settings",
    },
    
    // Dashboard
    dashboard: {
      title: "Pharmacy Dashboard",
      subtitle: "Local management + Snowflake synchronization",
      sync: "Synchronize",
      syncing: "Synchronizing...",
      syncCompleted: "Synchronization completed",
      syncError: "Synchronization error",
      
      // Stats cards
      stats: {
        totalOrders: "Total Orders",
        pending: "Pending",
        inProcess: "In Process", 
        dispensed: "Dispensed",
        ndcAssigned: "NDC Assigned",
        assigned: "assigned",
      },
      
      // Search and filters
      searchOrders: "Search Orders",
      searchPlaceholder: "Search by Patient ID, NDC, or Medication...",
      filterByPeriod: "Filter by Period",
      allDates: "All dates",
      today: "Today", 
      lastWeek: "Last week",
      lastMonth: "Last month",
      last3Months: "Last 3 months",
      last6Months: "Last 6 months",
      
      // Table headers
      table: {
        patientId: "Patient ID",
        medication: "Medication", 
        refills: "Refills",
        created: "Created",
        prescriber: "Prescriber",
        ndc: "NDC",
        status: "Status",
        actions: "Actions",
        scanNdc: "Scan NDC",
        dispense: "Dispense",
        details: "Details",
      },
      
      // Status messages
      showing: "Showing",
      of: "of",
      orders: "orders",
      noOrdersFound: "No orders found",
      noOrdersMessage: "Adjust filters or sync with Snowflake.",
    },
    
    // Inventory 
    inventory: {
      title: "Medication Inventory",
      subtitle: "Manage stock levels and medication supply",
      
      // Overview cards
      overview: {
        totalMedications: "Total Medications",
        lowStock: "Low Stock",
        criticalStock: "Critical Stock", 
        outOfStock: "Out of Stock",
        items: "items",
        medications: "medications",
      },
      
      // Table headers
      table: {
        medication: "Medication",
        ndc: "NDC",
        currentStock: "Current Stock",
        reserved: "Reserved",
        available: "Available",
        location: "Location",
        lastUpdated: "Last Updated",
        actions: "Actions",
        refill: "Refill",
        adjust: "Adjust",
      },
      
      // Stock levels
      stock: {
        units: "units",
        available: "available",
        reserved: "reserved",
        outOfStock: "Out of Stock",
        critical: "Critical",
        low: "Low",
        adequate: "Adequate",
      },
      
      // Refill dialog
      refill: {
        title: "Refill Inventory",
        subtitle: "Add units to medication stock",
        currentStock: "Current Stock",
        addUnits: "Units to Add",
        reason: "Reason",
        reasonPlaceholder: "e.g., New shipment received",
        cancel: "Cancel", 
        refill: "Refill Stock",
        success: "Stock refilled successfully",
        error: "Error refilling stock",
      },
      
      // Adjust dialog  
      adjust: {
        title: "Adjust Inventory",
        subtitle: "Manual stock correction",
        currentStock: "Current Stock",
        newStock: "New Stock Level",
        reason: "Reason for Adjustment",
        reasonPlaceholder: "e.g., Physical count correction",
        cancel: "Cancel",
        adjust: "Adjust Stock", 
        success: "Stock adjusted successfully",
        error: "Error adjusting stock",
      },
      
      // Messages
      noMedications: "No medications found",
      noMedicationsMessage: "Medications will appear here after Snowflake sync.",
    },
    
    // Reports
    reports: {
      title: "Dispensed Medication Reports", 
      subtitle: "Analysis and tracking of medications dispensed to patients",
      
      // Date controls
      dateRange: "Date Range",
      dateRangeSubtitle: "Select time period for reports",
      startDate: "Start Date",
      endDate: "End Date",
      
      // Summary stats
      summary: {
        totalDispensed: "Total Dispensed",
        unitsInPeriod: "Units in period",
        patientsServed: "Patients Served", 
        uniquePatients: "Unique patients",
        uniqueMedications: "Unique Medications",
        differentMedications: "Different medications",
        averagePerPatient: "Average per Patient",
        unitsPerPatient: "Units per patient",
      },
      
      // Tabs
      tabs: {
        medications: "By Medication",
        timeline: "By Date", 
        patient: "Patient History",
      },
      
      // Medication report
      medicationReport: {
        title: "Report by Medication",
        subtitle: "Detailed dispensing statistics by medication",
        headers: {
          medication: "Medication",
          ndc: "NDC", 
          totalDispensed: "Total Dispensed",
          patientsServed: "Patients Served",
          averagePerPatient: "Average per Patient",
          lastDispensed: "Last Dispensed",
        },
        units: "units",
        noData: "No data",
        noDataMessage: "No medications dispensed in the selected period.",
      },
      
      // Timeline report
      timelineReport: {
        title: "Report by Date",
        subtitle: "Day-by-day dispensing activity",
        headers: {
          date: "Date",
          patientsServed: "Patients Served", 
          unitsDispensed: "Units Dispensed",
          uniqueMedications: "Unique Medications",
        },
        patients: "patients",
        noActivity: "No activity",
        noActivityMessage: "No dispensing activity in the selected period.",
      },
      
      // Patient history
      patientReport: {
        title: "Patient History",
        subtitle: "Search medication history by patient",
        patientId: "Patient ID",
        patientIdPlaceholder: "Enter patient ID...",
        clear: "Clear",
        headers: {
          medication: "Medication",
          ndc: "NDC",
          quantity: "Quantity", 
          dispensedDate: "Dispensed Date",
          location: "Location",
          lot: "Lot",
        },
        units: "units",
        noHistory: "No history",
        noHistoryMessage: "No medication history found for this patient.",
        loading: "Loading history...",
      },
    },
    
    // Common
    common: {
      loading: "Loading...",
      error: "Error",
      success: "Success",
      cancel: "Cancel",
      save: "Save",
      delete: "Delete",
      edit: "Edit", 
      view: "View",
      search: "Search",
      filter: "Filter",
      clear: "Clear",
      apply: "Apply",
      reset: "Reset",
      close: "Close",
      back: "Back",
      next: "Next",
      previous: "Previous",
      yes: "Yes",
      no: "No",
      ok: "OK",
      notifications: "Notifications",
    },
    
    // Sidebar
    sidebar: {
      mainNavigation: "Main Navigation",
      system: "System",
      overdueOrders: "overdue orders",
      hybridSystem: "Hybrid System",
      postgresqlSnowflake: "● PostgreSQL + Snowflake",
    },
    
    // Language selector
    language: {
      title: "Language",
      english: "English",
      spanish: "Español",
    },
  },
  
  es: {
    // Navigation
    nav: {
      dashboard: "Dashboard", 
      orders: "Órdenes Activas",
      scan: "Escanear NDC",
      inventory: "Inventario",
      patients: "Pacientes", 
      reports: "Reportes",
      settings: "Configuración",
    },
    
    // Dashboard
    dashboard: {
      title: "Dashboard de Farmacia",
      subtitle: "Gestión local + sincronización desde Snowflake",
      sync: "Sincronizar",
      syncing: "Sincronizando...",
      syncCompleted: "Sincronización completada",
      syncError: "Error de sincronización",
      
      // Stats cards
      stats: {
        totalOrders: "Total de Órdenes",
        pending: "Pendientes",
        inProcess: "En Proceso",
        dispensed: "Dispensadas", 
        ndcAssigned: "NDC Asignados",
        assigned: "asignados",
      },
      
      // Search and filters
      searchOrders: "Buscar Órdenes",
      searchPlaceholder: "Buscar por ID Paciente, NDC, o Medicación...",
      filterByPeriod: "Filtrar por Período",
      allDates: "Todas las fechas",
      today: "Hoy",
      lastWeek: "Última semana", 
      lastMonth: "Último mes",
      last3Months: "Últimos 3 meses",
      last6Months: "Últimos 6 meses",
      
      // Table headers
      table: {
        patientId: "ID Paciente",
        medication: "Medicación",
        refills: "Refills", 
        created: "Creada",
        prescriber: "Prescriptor",
        ndc: "NDC",
        status: "Estado",
        actions: "Acciones",
        scanNdc: "Scan NDC",
        dispense: "Dispensar",
        details: "Detalles",
      },
      
      // Status messages
      showing: "Mostrando",
      of: "de", 
      orders: "órdenes",
      noOrdersFound: "No se encontraron órdenes",
      noOrdersMessage: "Ajusta filtros o sincroniza con Snowflake.",
    },
    
    // Inventory
    inventory: {
      title: "Inventario de Medicamentos",
      subtitle: "Gestionar niveles de stock y suministro de medicamentos",
      
      // Overview cards
      overview: {
        totalMedications: "Total Medicamentos",
        lowStock: "Stock Bajo",
        criticalStock: "Stock Crítico",
        outOfStock: "Agotado",
        items: "artículos",
        medications: "medicamentos",
      },
      
      // Table headers
      table: {
        medication: "Medicamento",
        ndc: "NDC",
        currentStock: "Stock Actual",
        reserved: "Reservado", 
        available: "Disponible",
        location: "Ubicación",
        lastUpdated: "Última Actualización",
        actions: "Acciones",
        refill: "Rellenar",
        adjust: "Ajustar",
      },
      
      // Stock levels
      stock: {
        units: "unidades",
        available: "disponible", 
        reserved: "reservado",
        outOfStock: "Agotado",
        critical: "Crítico",
        low: "Bajo",
        adequate: "Adecuado",
      },
      
      // Refill dialog
      refill: {
        title: "Rellenar Inventario",
        subtitle: "Agregar unidades al stock del medicamento",
        currentStock: "Stock Actual",
        addUnits: "Unidades a Agregar",
        reason: "Motivo",
        reasonPlaceholder: "ej., Nuevo envío recibido",
        cancel: "Cancelar",
        refill: "Rellenar Stock",
        success: "Stock rellenado exitosamente",
        error: "Error al rellenar stock",
      },
      
      // Adjust dialog
      adjust: {
        title: "Ajustar Inventario", 
        subtitle: "Corrección manual de stock",
        currentStock: "Stock Actual",
        newStock: "Nuevo Nivel de Stock",
        reason: "Motivo del Ajuste",
        reasonPlaceholder: "ej., Corrección de conteo físico",
        cancel: "Cancelar",
        adjust: "Ajustar Stock",
        success: "Stock ajustado exitosamente",
        error: "Error al ajustar stock",
      },
      
      // Messages
      noMedications: "No se encontraron medicamentos",
      noMedicationsMessage: "Los medicamentos aparecerán aquí después de la sincronización con Snowflake.",
    },
    
    // Reports
    reports: {
      title: "Reportes de Medicamentos Dispensados",
      subtitle: "Análisis y seguimiento de medicamentos dispensados a pacientes",
      
      // Date controls
      dateRange: "Rango de Fechas",
      dateRangeSubtitle: "Seleccionar el período de tiempo para los reportes",
      startDate: "Fecha Inicio",
      endDate: "Fecha Fin",
      
      // Summary stats
      summary: {
        totalDispensed: "Total Dispensado",
        unitsInPeriod: "Unidades en el período",
        patientsServed: "Pacientes Atendidos",
        uniquePatients: "Pacientes únicos", 
        uniqueMedications: "Medicamentos Únicos",
        differentMedications: "Diferentes medicamentos",
        averagePerPatient: "Promedio por Paciente",
        unitsPerPatient: "Unidades por paciente",
      },
      
      // Tabs
      tabs: {
        medications: "Por Medicamento",
        timeline: "Por Fecha",
        patient: "Historial Paciente",
      },
      
      // Medication report
      medicationReport: {
        title: "Reporte por Medicamento",
        subtitle: "Estadísticas detalladas de dispensación por medicamento",
        headers: {
          medication: "Medicamento",
          ndc: "NDC",
          totalDispensed: "Total Dispensado", 
          patientsServed: "Pacientes Servidos",
          averagePerPatient: "Promedio por Paciente",
          lastDispensed: "Última Dispensación",
        },
        units: "unidades",
        noData: "Sin datos",
        noDataMessage: "No hay medicamentos dispensados en el período seleccionado.",
      },
      
      // Timeline report
      timelineReport: {
        title: "Reporte por Fecha",
        subtitle: "Actividad de dispensación día por día",
        headers: {
          date: "Fecha",
          patientsServed: "Pacientes Atendidos",
          unitsDispensed: "Unidades Dispensadas", 
          uniqueMedications: "Medicamentos Únicos",
        },
        patients: "pacientes",
        noActivity: "Sin actividad",
        noActivityMessage: "No hay actividad de dispensación en el período seleccionado.",
      },
      
      // Patient history
      patientReport: {
        title: "Historial de Paciente",
        subtitle: "Buscar historial de medicamentos por paciente", 
        patientId: "ID de Paciente",
        patientIdPlaceholder: "Ingrese ID del paciente...",
        clear: "Limpiar",
        headers: {
          medication: "Medicamento",
          ndc: "NDC",
          quantity: "Cantidad",
          dispensedDate: "Fecha Dispensación",
          location: "Ubicación", 
          lot: "Lote",
        },
        units: "unidades",
        noHistory: "Sin historial",
        noHistoryMessage: "No se encontró historial de medicamentos para este paciente.",
        loading: "Cargando historial...",
      },
    },
    
    // Common
    common: {
      loading: "Cargando...",
      error: "Error",
      success: "Éxito", 
      cancel: "Cancelar",
      save: "Guardar",
      delete: "Eliminar",
      edit: "Editar",
      view: "Ver",
      search: "Buscar",
      filter: "Filtrar",
      clear: "Limpiar",
      apply: "Aplicar",
      reset: "Restablecer", 
      close: "Cerrar",
      back: "Atrás",
      next: "Siguiente",
      previous: "Anterior",
      yes: "Sí",
      no: "No",
      ok: "OK",
      notifications: "Notificaciones",
    },
    
    // Sidebar
    sidebar: {
      mainNavigation: "Navegación Principal",
      system: "Sistema",
      overdueOrders: "órdenes vencidas",
      hybridSystem: "Sistema Híbrido",
      postgresqlSnowflake: "● PostgreSQL + Snowflake",
    },
    
    // Language selector
    language: {
      title: "Idioma",
      english: "English", 
      spanish: "Español",
    },
  },
};

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;
export type NestedTranslationKey = string;

export const defaultLanguage: Language = 'es'; // Default to Spanish
export const supportedLanguages: Language[] = ['en', 'es'];