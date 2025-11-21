// Translation system for PharmDispense
export const translations = {
  en: {
    // Navigation
    nav: {
      dashboard: "Dashboard",
      medications: "Medications",
      apretude: "Apretude",
      cabenuva: "Cabenuva",
      yeztugo: "Yeztugo",
      sunlenca: "Sunlenca",
      process: "Process",
      readyToSchedule: "Ready to Schedule",
      dispensed: "Dispensed",
      system: "System",
      injectionSchedules: "Injection Schedules",
      careManager: "Care Manager",
      frontDeskTasks: "Front Desk Tasks",
      completedTasks: "Completed Tasks",
      billing: "Billing",
      debtCollection: "Debt Collection",
      roleManual: "Role Manual",
      orders: "Active Orders", 
      scan: "Scan NDC",
      inventory: "Inventory",
      patients: "Patients",
      reports: "Reports",
      settings: "Settings",
      auditLogs: "Audit Logs",
      hybridSystem: "Hybrid System",
      postgresSnowflake: "PostgreSQL + Snowflake",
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
    
    // Front Desk Tasks
    frontDesk: {
      title: "Front Desk Tasks",
      weekOf: "Week of",
      tasks: "Tasks",
      noTasksThisWeek: "No tasks scheduled for this week",
      provider: "Provider",
      patientId: "Patient ID",
      patient: "Patient",
      type: "Type",
      insurance: "Insurance",
      paymentType: "Payment Type",
      selectPaymentType: "Select...",
      copay: "Copay",
      deductible: "Deductible",
      coinsurance: "Coinsurance",
      amount: "Amount",
      process: "Process",
      signatureRequired: "Consent Exp",
      notes: "Notes",
      loading: "Loading...",
      unknown: "Unknown",
      blissCares: "BLISS CARES",
      filters: "Filters",
      filterByDate: "Filter by Date",
      filterByProvider: "Filter by Provider",
      allDates: "All Dates",
      allProviders: "All Providers",
      paymentProcessed: "Payment Processed",
      paymentSuccess: "Payment saved successfully to billing",
      error: "Error",
      selectPaymentTypeAndAmount: "Please select payment type and amount",
      signatureExpired: "Consent Exp - Patient must re-sign consent",
      expirationDate: "Expiration Date",
      patientSigned: "Patient Signed",
      insuranceVerified: "Insurance Verified",
      insuranceVerification: "Insurance Verification",
      insuranceVerificationUpdated: "Insurance verification status updated successfully",
      markAsCompleted: "Mark as Completed",
      taskCompleted: "Task Completed",
      taskMarkedAsCompleted: "Task has been marked as completed successfully",
      date: "Date",
      appointmentType: "Appointment Type",
      payment: "Payment",
      signExpiration: "Consent Exp",
      balance: "Balance",
      noShow: "No Show",
      completeTask: "Complete Task",
      insuranceVerifiedLabel: "Insurance Verified",
      signatureExpiredNote: "Consent Expired",
      patientNeedSignatures: "Patient needs signatures",
    },

    // Completed Tasks
    completedTasks: {
      title: "Completed Tasks",
      description: "View all completed front desk tasks grouped by provider",
      noTasks: "No completed tasks found",
      noProvider: "No Provider",
      task: "task",
      tasks: "tasks",
      tasksFor: "Completed tasks for",
      completed: "Completed",
      appointmentDate: "Appointment",
      completedBy: "Completed By",
      completedDate: "Completed On",
      notes: "Notes",
    },

    // Care Manager Dashboard
    careManager: {
      title: "Patient Care Management",
      totalPatients: "Total Patients",
      blissCaresProgram: "BLISS CARES PROGRAM",
      needsAssistance: "Needs Assistance",
      immediateFollowUp: "Immediate follow-up required",
      watchList: "Watch List",
      approachingTarget: "Approaching target date",
      lastSync: "Last sync",
      loadingPatients: "Loading patients...",
      searchPlaceholder: "Search by name, ID, medication, NDC, diagnosis, or insurance...",
      noPatients: "No patients found",
      
      // Urgent Alerts
      urgentAlerts: "Urgent Alerts",
      noAlerts: "No urgent alerts at this time",
      requiresAppointment: "Requires appointment as soon as possible",
      viewPatient: "View Patient",
      alertCreatedBy: "Registered by",
      alertCreatedAt: "on",
      
      // Action badges
      actionBadge: "ACTION",
      watchBadge: "WATCH",
      
      // Mobile view labels
      diagnosis: "Diagnosis",
      insurance: "Insurance", 
      medications: "Medications",
      noMedications: "No medications",
      
      // Table headers
      table: {
        action: "Action",
        id: "ID",
        medication: "Medication",
        ndc: "NDC",
        lastAdministered: "Last Administered",
        diagnosis: "Diagnosis",
        insurance: "Insurance",
        lastVisit: "Last Visit",
        nextVisit: "Next Visit",
        workedBy: "Worked By",
        lastAction: "Last Action",
        note: "Note",
        actions: "Actions",
        status: "Status",
      },
      
      // Status values
      status: {
        urgent: "URGENT",
        normal: "Normal",
      },
      
      // Buttons and actions
      ccmAction: "CCM Action",
      printId: "Print ID",
      details: "Details",
      notWorked: "Not worked",
      unknownUser: "Unknown user",
      
      // Dialogs
      recordAction: {
        title: "Record CCM Action",
        description: "Record a Care Management action for",
        comment: "Comment",
        commentPlaceholder: "Enter details about this action...",
        cancel: "Cancel",
        save: "Save Action",
        saving: "Saving...",
      },
      
      patientDetails: {
        title: "Patient Details",
        description: "Complete information for",
        patientId: "Patient ID",
        name: "Name",
        dob: "Date of Birth",
        gender: "Gender",
        address: "Address",
        mobilePhone: "Mobile Phone",
        email: "Email",
        diagnosisType: "Diagnosis Type",
        primaryInsurance: "Primary Insurance",
        secondaryInsurance: "Secondary Insurance",
        lastVisitDate: "Last Visit Date",
        lastVisitType: "Last Visit Type",
        lastVisitProvider: "Last Visit Provider",
        nextVisitDate: "Next Visit Date",
        nextVisitType: "Next Visit Type",
        nextVisitProvider: "Next Visit Provider",
        monthsBetween: "Months Between Visits",
        targetDate: "Target Date",
        exceedsTarget: "Exceeds Target",
        actionHistory: "Action History",
        noActions: "No actions recorded yet.",
        close: "Close",
        
        // Medication status section
        medicationStatus: "Medication Status",
        noMedications: "No medications assigned",
        status: "Status",
        appointmentDate: "Appointment",
        assignedBy: "Assigned by",
        confirmedBy: "Confirmed by",
        dispensedDate: "Dispensed",
        dispensedBy: "Dispensed by",
        preparedBy: "Prepared by",
        notScheduled: "Not scheduled",
        notDispensed: "Not dispensed",
        notPrepared: "Not prepared",
      },
    },
    
    // Billing
    billing: {
      title: "BLISS CARES Copay",
      subtitle: "Manage monthly patient billing and payments",
      syncFromSnowflake: "Sync from Snowflake",
      updateAllowances: "Update Allowances",
      selectMonth: "Select Month:",
      searchPlaceholder: "Search by Patient ID or Name...",
      showing: "Showing",
      patients: "patients",
      patient: "patient",
      noRecordsFound: "No billing records found for",
      
      // Table headers
      table: {
        date: "Date",
        patientId: "Patient ID",
        patient: "Patient",
        apptType: "Appt Type",
        provider: "Provider",
        insurance: "Insurance",
        copay: "Copay",
        deductible: "Deductible",
        coinsurance: "Coinsurance",
        received: "Received",
        allowance: "Allowance",
        balance: "Patient Balance",
        patientDue: "Patient Due",
        initials: "Initials",
        notes: "Notes",
        status: "Status",
        claimNumber: "Claim #",
        eobReceived: "EOB Received",
        eobBalance: "EOB Balance",
        payment: "Payment",
        difference: "Difference",
        flags: "Flags",
      },
      
      // Detail Modal
      modal: {
        title: "Billing Details",
        patientInfo: "Patient Information",
        appointment: "Appointment:",
        provider: "Provider:",
        insurance: "Insurance:",
        type: "Type:",
        claimNumber: "Claim #:",
        
        paymentAmounts: "Payment Amounts",
        copay: "Copay",
        deductible: "Deductible",
        coinsurance: "Coinsurance",
        totalDebt: "Total Debt:",
        monthlyAllowance: "Monthly Allowance:",
        balance: "Patient Balance:",
        
        statusProcessing: "Status & Processing",
        status: "Status",
        claimStatus: "Claim Status",
        yourInitials: "Your Initials (Required)",
        initialsPlaceholder: "e.g., JD",
        notes: "Notes (Optional)",
        notesPlaceholder: "Add any notes about this transaction...",
        
        history: "History",
        by: "By:",
        
        // Payment breakdown
        paymentInfo: "Payment Information",
        totalPaid: "Total Paid",
        timesPaid: "Times Paid",
        
        // Claim selector
        multipleClaims: "Multiple Claims Available - Select One",
        selectedClaim: "Selected",
      },
      
      // Status values
      statuses: {
        pending: "Pending",
        in_progress: "In Progress",
        pending_to_billing: "Pending to Billing Process",
        collected: "Received",
        completed: "Completed",
      },
      
      // Claim status values
      claimStatuses: {
        no_claim: "No Claim",
        with_claim: "With Claim",
        submitted: "Submitted",
        processed: "Processed",
      },
      
      // Messages
      messages: {
        syncComplete: "Billing data synchronized successfully",
        syncFailed: "Failed to sync billing data",
        allowancesUpdated: "Monthly allowances updated successfully",
        allowancesFailed: "Failed to update allowances",
        recordUpdated: "Billing record updated successfully",
        recordUpdateFailed: "Failed to update billing record",
        initialsRequired: "Please enter your initials",
        claimSelected: "Claim selected successfully. Record data has been updated.",
        claimSelectionFailed: "Failed to select claim. Please try again.",
        noAmountToCollect: "No amount to collect",
        noAmountToRefund: "No amount to refund",
        noPaymentToRefund: "No payment processed to refund",
        paymentProcessedSuccess: "Payment processed successfully",
        refundProcessedSuccess: "Refund processed successfully",
        errorProcessingPayment: "Error processing payment",
        errorProcessingRefund: "Error processing refund",
        notificationSent: "Notification sent to billing department",
        errorSendingNotification: "Error sending notification",
      },
      
      // Quick Actions
      quickActions: {
        claimComparison: "Claim Comparison",
        totalCollected: "Total Collected",
        difference: "Difference",
        refundRequired: "Refund Required",
        collectionPending: "Collection Pending",
        patient: "Patient",
        claim: "Claim",
        date: "Date",
        collected: "Collected",
        pending: "Pending",
        toRefund: "To Refund",
        noClaimAssigned: "No Claim Assigned",
        processPayment: "Process Payment",
        processRefund: "Process Refund",
        notifyBilling: "Notify Billing",
        sendNotification: "Send Notification",
        confirmCollectionMessage: "Do you want to process the difference collection via Clover?",
        confirmRefundMessage: "Do you want to process the refund via Clover?",
        noClaimMessage: "This record does not have a claim number. Cannot verify the correct amount.",
        messageForBilling: "Message for Billing (optional)",
        enterAdditionalInfo: "Enter additional information...",
        notificationWillBeSent: "A notification will be sent to the billing department to assign the claim.",
        missingClaimForPatient: "Missing claim for patient",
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
      medications: "Medicamentos",
      apretude: "Apretude",
      cabenuva: "Cabenuva",
      yeztugo: "Yeztugo",
      sunlenca: "Sunlenca",
      process: "Proceso",
      readyToSchedule: "Listo para Programar",
      dispensed: "Dispensado",
      system: "Sistema",
      injectionSchedules: "Horarios de Inyección",
      careManager: "Gestor de Cuidado",
      frontDeskTasks: "Tareas de Recepción",
      billing: "Facturación",
      debtCollection: "Deudas y Cobros",
      roleManual: "Manual de Roles",
      orders: "Órdenes Activas",
      scan: "Escanear NDC",
      inventory: "Inventario",
      patients: "Pacientes", 
      reports: "Reportes",
      settings: "Configuración",
      auditLogs: "Registros de Auditoría",
      hybridSystem: "Sistema Híbrido",
      postgresSnowflake: "PostgreSQL + Snowflake",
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
    
    // Front Desk Tasks
    frontDesk: {
      title: "Tareas de Recepción",
      weekOf: "Semana del",
      tasks: "Tareas",
      noTasksThisWeek: "No hay tareas programadas para esta semana",
      provider: "Proveedor",
      patientId: "ID Paciente",
      patient: "Paciente",
      type: "Tipo",
      insurance: "Seguro",
      paymentType: "Tipo de Pago",
      selectPaymentType: "Seleccionar...",
      copay: "Copago",
      deductible: "Deducible",
      coinsurance: "Coaseguro",
      amount: "Cantidad",
      process: "Procesar",
      signatureRequired: "Exp. Consentimiento",
      notes: "Notas",
      loading: "Cargando...",
      unknown: "Desconocido",
      blissCares: "BLISS CARES",
      filters: "Filtros",
      filterByDate: "Filtrar por Fecha",
      filterByProvider: "Filtrar por Proveedor",
      allDates: "Todas las Fechas",
      allProviders: "Todos los Proveedores",
      paymentProcessed: "Pago Procesado",
      paymentSuccess: "Pago guardado exitosamente en facturación",
      error: "Error",
      selectPaymentTypeAndAmount: "Por favor seleccione tipo de pago y cantidad",
      signatureExpired: "Exp. Consentimiento - Paciente debe volver a firmar consentimiento",
      expirationDate: "Fecha de Expiración",
      patientSigned: "Paciente Firmado",
      insuranceVerified: "Seguro Verificado",
      insuranceVerification: "Verificación de Seguro",
      insuranceVerificationUpdated: "Estado de verificación de seguro actualizado exitosamente",
      markAsCompleted: "Marcar como Completado",
      taskCompleted: "Tarea Completada",
      taskMarkedAsCompleted: "La tarea ha sido marcada como completada exitosamente",
      date: "Fecha",
      appointmentType: "Tipo Cita",
      payment: "Pago",
      signExpiration: "Exp. Consentimiento",
      balance: "Balance",
      noShow: "No Show",
      completeTask: "Completar Tarea",
      insuranceVerifiedLabel: "Seguro Verificado",
      signatureExpiredNote: "Consentimiento Expirado",
      patientNeedSignatures: "Paciente necesita firmar",
    },

    // Completed Tasks
    completedTasks: {
      title: "Tareas Completadas",
      description: "Ver todas las tareas completadas de recepción agrupadas por proveedor",
      noTasks: "No se encontraron tareas completadas",
      noProvider: "Sin Proveedor",
      task: "tarea",
      tasks: "tareas",
      tasksFor: "Tareas completadas para",
      completed: "Completada",
      appointmentDate: "Cita",
      completedBy: "Completado Por",
      completedDate: "Completado El",
      notes: "Notas",
    },

    // Care Manager Dashboard
    careManager: {
      title: "Gestión de Cuidado de Pacientes",
      totalPatients: "Total de Pacientes",
      blissCaresProgram: "PROGRAMA BLISS CARES",
      needsAssistance: "Necesita Asistencia",
      immediateFollowUp: "Seguimiento inmediato requerido",
      watchList: "Lista de Vigilancia",
      approachingTarget: "Aproximándose a fecha objetivo",
      lastSync: "Última sincronización",
      loadingPatients: "Cargando pacientes...",
      searchPlaceholder: "Buscar por nombre, ID, medicamento, NDC, diagnóstico o seguro...",
      noPatients: "No se encontraron pacientes",
      
      // Urgent Alerts
      urgentAlerts: "Alertas Urgentes",
      noAlerts: "No hay alertas urgentes en este momento",
      requiresAppointment: "Requiere cita lo más pronto posible",
      viewPatient: "Ver Paciente",
      alertCreatedBy: "Registrado por",
      alertCreatedAt: "el",
      
      // Action badges
      actionBadge: "ACCIÓN",
      watchBadge: "VIGILAR",
      
      // Mobile view labels
      diagnosis: "Diagnóstico",
      insurance: "Seguro", 
      medications: "Medicamentos",
      noMedications: "Sin medicamentos",
      
      // Table headers
      table: {
        action: "Acción",
        id: "ID",
        medication: "Medicamento",
        ndc: "NDC",
        lastAdministered: "Última Admin.",
        diagnosis: "Diagnóstico",
        insurance: "Seguro",
        lastVisit: "Última Visita",
        nextVisit: "Próxima Visita",
        workedBy: "Trabajado Por",
        lastAction: "Última Acción",
        note: "Nota",
        actions: "Acciones",
        status: "Estado",
      },
      
      // Status values
      status: {
        urgent: "URGENTE",
        normal: "Normal",
      },
      
      // Buttons and actions
      ccmAction: "Acción CCM",
      printId: "Imprimir ID",
      details: "Detalles",
      notWorked: "Sin trabajar",
      unknownUser: "Usuario desconocido",
      
      // Dialogs
      recordAction: {
        title: "Registrar Acción CCM",
        description: "Registrar acción de Gestión de Cuidados para",
        comment: "Comentario",
        commentPlaceholder: "Ingrese detalles sobre esta acción...",
        cancel: "Cancelar",
        save: "Guardar Acción",
        saving: "Guardando...",
      },
      
      patientDetails: {
        title: "Detalles del Paciente",
        description: "Información completa de",
        patientId: "ID del Paciente",
        name: "Nombre",
        dob: "Fecha de Nacimiento",
        gender: "Género",
        address: "Dirección",
        mobilePhone: "Teléfono Móvil",
        email: "Correo Electrónico",
        diagnosisType: "Tipo de Diagnóstico",
        primaryInsurance: "Seguro Primario",
        secondaryInsurance: "Seguro Secundario",
        lastVisitDate: "Fecha Última Visita",
        lastVisitType: "Tipo Última Visita",
        lastVisitProvider: "Proveedor Última Visita",
        nextVisitDate: "Fecha Próxima Visita",
        nextVisitType: "Tipo Próxima Visita",
        nextVisitProvider: "Proveedor Próxima Visita",
        monthsBetween: "Meses Entre Visitas",
        targetDate: "Fecha Objetivo",
        exceedsTarget: "Excede Objetivo",
        actionHistory: "Historial de Acciones",
        noActions: "No se han registrado acciones aún.",
        close: "Cerrar",
        
        // Medication status section
        medicationStatus: "Estado de Medicamentos",
        noMedications: "Sin medicamentos asignados",
        status: "Estado",
        appointmentDate: "Cita",
        assignedBy: "Asignado por",
        confirmedBy: "Confirmado por",
        dispensedDate: "Dispensado",
        dispensedBy: "Dispensado por",
        preparedBy: "Preparado por",
        notScheduled: "Sin programar",
        notDispensed: "Sin dispensar",
        notPrepared: "Sin preparar",
      },
    },
    
    // Billing
    billing: {
      title: "BLISS CARES Copay",
      subtitle: "Gestionar facturación mensual y pagos de pacientes",
      syncFromSnowflake: "Sincronizar desde Snowflake",
      updateAllowances: "Actualizar Asignaciones",
      selectMonth: "Seleccionar Mes:",
      searchPlaceholder: "Buscar por ID de Paciente o Nombre...",
      showing: "Mostrando",
      patients: "pacientes",
      patient: "paciente",
      noRecordsFound: "No se encontraron registros de facturación para",
      
      // Table headers
      table: {
        date: "Fecha",
        patientId: "ID Paciente",
        patient: "Paciente",
        apptType: "Tipo Cita",
        provider: "Proveedor",
        insurance: "Seguro",
        copay: "Copago",
        deductible: "Deducible",
        coinsurance: "Coaseguro",
        received: "Recibido",
        allowance: "Asignación",
        balance: "Balance Paciente",
        patientDue: "Deuda Paciente",
        initials: "Iniciales",
        notes: "Notas",
        status: "Estado",
        claimNumber: "# Reclamo",
        eobReceived: "EOB Recibido",
        eobBalance: "Balance EOB",
        payment: "Pago",
        difference: "Diferencia",
        flags: "Alertas",
      },
      
      // Detail Modal
      modal: {
        title: "Detalles de Facturación",
        patientInfo: "Información del Paciente",
        appointment: "Cita:",
        provider: "Proveedor:",
        insurance: "Seguro:",
        type: "Tipo:",
        claimNumber: "# de Reclamo:",
        
        paymentAmounts: "Montos de Pago",
        copay: "Copago",
        deductible: "Deducible",
        coinsurance: "Coaseguro",
        totalDebt: "Deuda Total:",
        monthlyAllowance: "Asignación Mensual:",
        balance: "Balance Paciente:",
        
        statusProcessing: "Estado y Procesamiento",
        status: "Estado",
        claimStatus: "Estado del Reclamo",
        yourInitials: "Sus Iniciales (Requerido)",
        initialsPlaceholder: "ej., JD",
        notes: "Notas (Opcional)",
        notesPlaceholder: "Agregue notas sobre esta transacción...",
        
        history: "Historial",
        by: "Por:",
        
        // Payment breakdown
        paymentInfo: "Información de Pagos",
        totalPaid: "Total Pagado",
        timesPaid: "Veces Pagado",
        
        // Claim selector
        multipleClaims: "Múltiples Reclamos Disponibles - Seleccione Uno",
        selectedClaim: "Seleccionado",
      },
      
      // Status values
      statuses: {
        pending: "Pendiente",
        in_progress: "En Progreso",
        pending_to_billing: "Pendiente a Proceso de Facturación",
        collected: "Recibido",
        completed: "Completado",
      },
      
      // Claim status values
      claimStatuses: {
        no_claim: "Sin Reclamo",
        with_claim: "Con Reclamo",
        submitted: "Enviado",
        processed: "Procesado",
      },
      
      // Messages
      messages: {
        syncComplete: "Datos de facturación sincronizados exitosamente",
        syncFailed: "Error al sincronizar datos de facturación",
        allowancesUpdated: "Asignaciones mensuales actualizadas exitosamente",
        allowancesFailed: "Error al actualizar asignaciones",
        recordUpdated: "Registro de facturación actualizado exitosamente",
        recordUpdateFailed: "Error al actualizar registro de facturación",
        initialsRequired: "Por favor ingrese sus iniciales",
        claimSelected: "Reclamo seleccionado exitosamente. Los datos del registro han sido actualizados.",
        claimSelectionFailed: "Error al seleccionar reclamo. Por favor intente de nuevo.",
        noAmountToCollect: "No hay monto para cobrar",
        noAmountToRefund: "No hay monto para devolver",
        noPaymentToRefund: "No hay pago procesado para devolver",
        paymentProcessedSuccess: "Pago procesado exitosamente",
        refundProcessedSuccess: "Devolución procesada exitosamente",
        errorProcessingPayment: "Error al procesar pago",
        errorProcessingRefund: "Error al procesar devolución",
        notificationSent: "Notificación enviada al departamento de facturación",
        errorSendingNotification: "Error al enviar notificación",
      },
      
      // Quick Actions
      quickActions: {
        claimComparison: "Comparación con Claim",
        totalCollected: "Cobrado Total",
        difference: "Diferencia",
        refundRequired: "Devolución Requerida",
        collectionPending: "Cobro Pendiente",
        patient: "Paciente",
        claim: "Claim",
        date: "Fecha",
        collected: "Cobrado",
        pending: "Pendiente",
        toRefund: "A Devolver",
        noClaimAssigned: "Sin Claim Asignado",
        processPayment: "Procesar Cobro",
        processRefund: "Procesar Devolución",
        notifyBilling: "Notificar a Billing",
        sendNotification: "Enviar Notificación",
        confirmCollectionMessage: "¿Desea procesar el cobro de la diferencia vía Clover?",
        confirmRefundMessage: "¿Desea procesar la devolución vía Clover?",
        noClaimMessage: "Este registro no tiene un número de claim. No se puede verificar el monto correcto.",
        messageForBilling: "Mensaje para Billing (opcional)",
        enterAdditionalInfo: "Ingrese información adicional...",
        notificationWillBeSent: "Se enviará una notificación al departamento de billing para asignar el claim.",
        missingClaimForPatient: "Claim faltante para paciente",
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