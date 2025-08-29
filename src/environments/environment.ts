export const environment = {
  production: false,
  text: "This is development environment",
  name: "development environment",

  //HOSTS BACK
  API_PESNOT: "https://desa-api-pesnot.funcionjudicial.gob.ec",
  API: "https://desa-api.funcionjudicial.gob.ec",
  API_TELEMATICO: "https://desa-api-telematico.funcionjudicial.gob.ec",
  API_DASHBOARD: "https://desa-dashboard-pesnot.funcionjudicial.gob.ec",

  //MS_{MICRO SERVICIO}
  MS_GESTION_NOTARIAS_SERVICE: '/gestion-notarias-service/api',
  MS_PESNOT_SERVICE: '/PESNOT-SERVICE/api',
  REPOSITORIO_SERVICE: '/REPOSITORIO-SERVICE/api',
  NOTARIAS_SERVICE_PESNOT: '/NOTARIAS-PESNOT-SERVICE/api',
  MICROSERVICE_CJ_FIRMA_ELECTRONICA: '/CJ-FIRMA-ELECTRONICA/api',

  MS_DINARP: '/CONSULTA-EXTERNO-SERVICE/api/consulta-externo/entidad/query/rc/',
  MS_CATALOGO_PESNOT: '/NOTARIAS-PESNOT-SERVICE/api/pesnot/query/catalog/obtenerPorNemonico',
  MS_GESTION_NOTARIAS_SERVIVCE: '/gestion-notarias-service/api',
  MS_PARAMETROS_SISTEMA_PESNOT: '/pesnot-resumen-service/api/parametros-sistema-pesnot',
  MS_SOLICITUD_ACTO_DETALLE: '/pesnot-resumen-service/api/solicitud-actos-detalle-recaudacion',
  MS_GESTION_NOTARIAS_SOLICITUD_ACTOS: '/gestion-notarias-service/api/solicitud_actos',
  MS_GESTION_NOTARIAS_SERVICE_REPORTE_AGENDAMIENTO_RECAUDACION: '/gestion-notarias-service/api/reporte-agendamiento-recaudacion',
  MS_PESNOT_ACTO_SERVICE: '/PESNOT-SERVICE/api/pesnot-acto',
  MS_PESNOT_VALORES_PAGADOS: '/gestion-notarias-service/api/valores-pagados',

  CATALOGO_AUXILIAR: '/catalogo-auxiliar',
  PESNOT_ACTO: '/pesnot-acto',
  CAJA_APERTURA_CIERRE: '/caja-apertura-cierre',

  //endpoints for PARAMETROS_SISTEMA_PESNOT
  ENDPOINT_GET_IVA: '/valor-by-codigo/Tarifas del Iva/descripcion/4',
  MS_DENOMINACION: '/api/CajaDenominacionLote',
  MS_APERTURACIERRA: '/api/CajaAperturaCierre',
  MS_ACTUALIZARESTADOCAJA: '/api/CajaNotaria',

  EP_CAJA_NOTARIA_TELE: '/caja-notaria',
  EP_CAJA_APERTURA_CIERRA: '/caja-apertura-cierre',
  EP_RECAUDACION_PROCESO:'/solicitud_actos/recaudacion-proceso/',

  //ENDPOINTS
  ENDPOINT_REPORTE_AGENDAMIENTO: '/reporte-agendamiento-recaudacion',
  ENDPOINT_GET_REPORTE_AGENDAMIENTO_BY_ID: '/by-id',

  //endpoints for MS_SOLICITUD_ACTO
  ENDPOINT_POST_SOLICITUD_ACTO_ESTADO: '/update-solicitud',
  ENDPOINT_POST_SAVE_SOLICITUD_ACTO_RECAUDACION: '/store-recaudacion',

  //endpoints for MS_SOLICITUD_ACTO_DETALLE
  ENDPOINT_GET_SOLICITUD_ACTO_DETALLE: '/indexPaginated',

  //endpoints for MS_GESTION_NOTARIAS_SERVIVCE
  ENDPOINT_GET_VALORES_PAGADOS_ALL: '/valores-pagados/all',
  ENDPOINT_GET_VALORES_PAGADOS_FILTROS: '/reporte-valores-pagados',
  //endpoints for MS_PESNOT_ACTO
  ENDPOINT_POST_PESNOT_ACTO_GENERATE_PDF: '/command/generate-pdf/recibo-recaudacion',
  ENDPOINT_GET_PARAMETERS_BY_CODE: '/pesnot/query/parametros_sistema/codigo',
  ENDPOINT_GET_BY_NEMONICO_PADRE: '/by-nemonico-padre',
  ENDPOINT_GET_BY_NEMONICO: '/byNemonico',
  ENDPOINT_GET_VS_INGRESOS_MEDIO_PAGO_BY_ID_CAJA_APERTURA_CIERRE: '/query/vs-ingresos-medio-pago/caja-apertura-cierre',
  ENDPOINT_POST_VALIDAR_CAJA_ABIERTA: '/validar-caja-abierta',
  ENDPOINT_POST_CAJA_APERTURA_CIERRE: '/caja-apertura-cierre',
  ENDPOINT_POST_BULK_CREATE_OR_UPDATE: '/command/caja-denominacion/bulk-create-or-update',

  //VARIABLE O CONSTANTE
  V_TIPO_DEPOSITO: 'TIPO-DEPOSITO',
  V_BANCO: 'BANCOS',
  V_ESTADOS_COBRO: 'ESTADO_RECAUDACION',
  V_MONEY_DENOMINACIONES_BILLETE: 'DENOMINACION-BILLETE',
  V_MONEY_DENOMINACIONES_MONEDA: 'DENOMINACION-MONEDA',
  NEMONICO_MEDIOS_PAGO: 'MEDIO-PAGO-SOLICITUD-ACTAS',
  NEMONICO_ESTADO_CAJA: 'ESTADO_CAJA',
  NEMONICO_ESTADO_CAJA_ABIERTA: 'CAJA_ABIERTA',
  NEMONICO_ESTADO_CAJA_CREATE: 'CAJA_CERRADA',
  NEMONICO_DENOMINACION_MONEDA: 'DENOMINACION-MONEDA',
  NEMONICO_DENOMINACION_DOLAR: 'DENOMINACION-BILLETE',
  NEMONICO_CAJA_CERRADA: 'CAJA_CERRADA',

  //ESTADO COBRO NEMONICO
  ESTADO_POR_COBRAR: 'POR-COBRAR',
  ESTADO_PAGADO: 'PAGADO-E',
  ESTADO_EN_PROCESO: 'EN-PROCESO',

  //MEDIOS DE PAGO NEMONICO
  PAGO_EFECTIVO: "EFECTIVO-S",
  PAGO_TARJETA: "TARJETA-S",
  PAGO_TRANSFERENCIA: "TRANSFERENCIA-S",
  DATE_FACTURA: 'FECHA_FACTURA',
};
