export class CedulaValidator {
  /**
   * Valida una cédula ecuatoriana según las reglas oficiales
   * @param cedula - Número de cédula a validar
   * @returns true si la cédula es válida, false en caso contrario
   */
  static validate(cedula: string): boolean {
    // Verificar que sea exactamente 10 dígitos
    if (!cedula || cedula.length !== 10 || !/^\d{10}$/.test(cedula)) {
      return false;
    }

    const cedulaArray = cedula.split('').map(Number);

    // Validar provincia (primeros dos dígitos)
    const provincia = parseInt(cedula.substring(0, 2));
    if (provincia < 0 || provincia > 24) {
      return false;
    }

    // Validar tercer dígito
    if (cedulaArray[2] >= 6) {
      return false;
    }

    // Validar dígito verificador usando algoritmo Módulo 10
    const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
    let suma = 0;

    for (let i = 0; i < 9; i++) {
      let producto = cedulaArray[i] * coeficientes[i];
      if (producto >= 10) {
        producto = Math.floor(producto / 10) + (producto % 10);
      }
      suma += producto;
    }

    const residuo = suma % 10;
    const digitoVerificador = residuo === 0 ? 0 : 10 - residuo;

    return cedulaArray[9] === digitoVerificador;
  }

  /**
   * Valida un RUC ecuatoriano
   * @param ruc - Número de RUC a validar
   * @returns true si el RUC es válido, false en caso contrario
   */
  static validateRuc(ruc: string): boolean {
    // Verificar que sea exactamente 13 dígitos
    if (!ruc || ruc.length !== 13 || !/^\d{13}$/.test(ruc)) {
      return false;
    }

    const rucArray = ruc.split('').map(Number);

    // Validar provincia (primeros dos dígitos)
    const provincia = parseInt(ruc.substring(0, 2));
    if (provincia < 1 || provincia > 22) {
      return false;
    }

    // Validar tercer dígito según tipo de contribuyente
    const tercerDigito = rucArray[2];
    if (tercerDigito !== 6 && tercerDigito !== 9) {
      return false;
    }

    // Validar últimos tres dígitos
    const ultimosTres = parseInt(ruc.substring(10, 13));
    if (ultimosTres === 0) {
      return false;
    }

    // Validar dígito verificador usando algoritmo Módulo 11
    const coeficientes = [3, 2, 7, 6, 5, 4, 3, 2];
    let suma = 0;

    for (let i = 0; i < 8; i++) {
      suma += rucArray[i] * coeficientes[i];
    }

    const residuo = suma % 11;
    const digitoVerificador = residuo === 0 ? 0 : 11 - residuo;

    // Para personas jurídicas (tercer dígito = 6), el verificador está en posición 9
    // Para instituciones públicas (tercer dígito = 9), el verificador está en posición 8
    const posicionVerificador = tercerDigito === 6 ? 9 : 8;

    return rucArray[posicionVerificador] === digitoVerificador;
  }
}
