import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class InputValidatorsService {

  /**
   * Validador para solo números
   */
  static soloNumeros(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      const soloNumeros = /^[0-9]+$/;
      return soloNumeros.test(control.value) ? null : { soloNumeros: true };
    };
  }

  /**
   * Validador para teléfono (permite + al inicio)
   */
  static telefono(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      const telefonoRegex = /^\+?[0-9]{7,15}$/;
      return telefonoRegex.test(control.value) ? null : { telefono: true };
    };
  }

  /**
   * Validador para nombres y apellidos (solo letras, espacios y caracteres especiales)
   */
  static nombresApellidos(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      const nombresRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ&\-' ]+$/;
      return nombresRegex.test(control.value) ? null : { nombresApellidos: true };
    };
  }

  /**
   * Validador para evitar espacios consecutivos
   */
  static sinEspaciosConsecutivos(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      const espaciosConsecutivos = /\s{2,}/;
      return espaciosConsecutivos.test(control.value) ? { espaciosConsecutivos: true } : null;
    };
  }

  /**
   * Validador para cédula ecuatoriana (10 dígitos)
   */
  static cedulaEcuatoriana(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      const cedulaRegex = /^[0-9]{10}$/;
      return cedulaRegex.test(control.value) ? null : { cedulaEcuatoriana: true };
    };
  }

  /**
   * Validador para email mejorado
   */
  static emailValido(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/;
      return emailRegex.test(control.value) ? null : { emailValido: true };
    };
  }

  /**
   * Validador para caracteres alfanuméricos únicamente
   */
  static soloAlfanumerico(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      const alfanumericoRegex = /^[a-zA-Z0-9]+$/;
      return alfanumericoRegex.test(control.value) ? null : { soloAlfanumerico: true };
    };
  }
}
