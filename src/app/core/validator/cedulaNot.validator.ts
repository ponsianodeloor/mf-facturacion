import { AbstractControl, ValidationErrors } from '@angular/forms';

export class CedulaNotValidator {
  static validate(control: AbstractControl): ValidationErrors | null {
    const value: string = (control.value || '').trim();

    if (!value) return null; // El required va aparte

    if (!/^\d{10}$|^\d{13}$/.test(value)) {
      return { invalidIdentificacion: 'La identificación debe tener 10 o 13 dígitos numéricos.' };
    }

    // Validación de cédula
    if (value.length === 10) {
      if (!CedulaNotValidator.validarCedula(value)) {
        return { invalidIdentificacion: 'La cédula ingresada no es válida.' };
      }
      return null; // cédula válida
    }

    // Validación de RUC (persona natural)
    if (value.length === 13) {
      const cedula = value.substring(0, 10);
      const establecimiento = value.substring(10);

      if (!CedulaNotValidator.validarCedula(cedula)) {
        return { invalidIdentificacion: 'El RUC no es válido: los primeros 10 dígitos no forman una cédula válida.' };
      }

      if (establecimiento !== '001') {
        return { invalidIdentificacion: 'El RUC debe terminar en 001.' };
      }

      return null; // RUC válido
    }

    return { invalidIdentificacion: 'Identificación inválida.' };
  }

  static validarCedula(cedula: string): boolean {
    if (!/^\d{10}$/.test(cedula)) return false;

    const provinceCode = parseInt(cedula.substring(0, 2), 10);
    if (provinceCode < 1 || provinceCode > 24) return false;

    const thirdDigit = parseInt(cedula.charAt(2), 10);
    if (thirdDigit >= 6) return false; // Solo persona natural

    const coef = [2, 1, 2, 1, 2, 1, 2, 1, 2];
    let sum = 0;

    for (let i = 0; i < 9; i++) {
      let val = parseInt(cedula.charAt(i)) * coef[i];
      if (val >= 10) val -= 9;
      sum += val;
    }

    const verifier = parseInt(cedula.charAt(9));
    const expected = (10 - (sum % 10)) % 10;

    return verifier === expected;
  }
}
