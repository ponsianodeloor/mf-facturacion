export interface Deposito {
    id?: number;
    idNotaria: number;
    fechaDeposito: Date;
    numeroDeposito: string;
    monto: number;
    idCodigoTipoDeposito: number | string;
    archivoComprobante: string;
    estadoConciliacion: string;
    observaciones: string;
    nombres_depositante: string;
    apellidos_depositante: string;
    cedula_depositante: string;
    numero_cuenta_consejo: string;
    idCodigoBanco: number | string;
    referenciaComprobante?: string;
    email?: string;
    fechaRegistro?: Date;
}
