export interface CajaDenominacion {
  idCatalogoDenominacion: number;
  cantidad: number;
  valor: number;
  subtotal: number;
}

export interface CabeceraCajaDenominacion {
  idCajaAperturaCierre: number;
  idCajero: number;
  idResponsable: number;
  idCatalogoEstadoCaja: number;
}
