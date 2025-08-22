export interface Denominacion {
  id: number;
  nemonico: string;
  nombre: string;       // viene como string "0.10", "1.00", etc.
  orden: number;
  descripcion: string;  // "10 Centavos", "1 Dólar", etc.
}
