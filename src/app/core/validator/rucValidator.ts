import { AbstractControl, ValidatorFn } from '@angular/forms';

export function rucValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const ruc: string = control.value;

    if (ruc === null || ruc === undefined || ruc === '') {
      return null;
    }

    if (ruc.length !== 13) {
      return { 'invalidLength': true };
    }

    if (!/^\d+$/.test(ruc)) {
      return { 'invalidFormat': true };
    }

    // Validar provincia (primeros dos dígitos)
    const provincia = Number(ruc.substring(0, 2));
    if (provincia < 1 || provincia > 24) {
      return { 'invalidProvincia': true };
    }

    // Validar tercer dígito
    const tercerDigito = Number(ruc.charAt(2));
    if (tercerDigito < 0 || tercerDigito > 9) {
      return { 'invalidTercerDigito': true };
    }

    // Validar últimos tres dígitos (debe terminar en 001, 002 o 003)
    const ultimosTres = ruc.substring(10, 13);
    if (!['001', '002', '003'].includes(ultimosTres)) {
      return { 'invalidUltimosTres': true };
    }

    // Validar los primeros 10 dígitos usando el algoritmo de cédula
    const primerosDiez = ruc.substring(0, 10);
    const primerosDiezArray = primerosDiez.split('').map(Number);

    // Validar tercer dígito de los primeros 10 (debe ser menor a 6)
    if (primerosDiezArray[2] >= 6) {
      return { 'invalidTercerDigitoCedula': true };
    }

    // Validar dígito verificador usando algoritmo Módulo 10 (como cédula)
    const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
    let suma = 0;

    for (let i = 0; i < 9; i++) {
      let producto = primerosDiezArray[i] * coeficientes[i];
      if (producto >= 10) {
        producto = Math.floor(producto / 10) + (producto % 10);
      }
      suma += producto;
    }

    const residuo = suma % 10;
    const digitoVerificador = residuo === 0 ? 0 : 10 - residuo;

    if (primerosDiezArray[9] !== digitoVerificador) {
      return { 'invalidDigitoVerificador': true };
    }

    return null;
  };
}
