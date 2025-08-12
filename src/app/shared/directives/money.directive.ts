import { Directive, ElementRef, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: 'input[appMoney]', // poner appMoney como atributo al input, sino no funciona pilas.
  standalone: true
})
export class MoneyDirective {
  constructor(
    private el: ElementRef<HTMLInputElement>,
    private control: NgControl
  ) {}

  /** Al dar click en el input, limpia el valor y el formControl */
  @HostListener('focus')
  onFocus(): void {
    this.el.nativeElement.value = '';
    this.control?.control?.setValue('', {
      emitEvent: false,
      emitModelToViewChange: false
    });
  }

  /** Normaliza cada cambio en el input */
  @HostListener('input', ['$event.target.value'])
  onInput(raw: string): void {
    const val = this.truncate(raw);
    /* Actualiza la vista */
    this.el.nativeElement.value = val;
    /* Sincroniza el formControl (si existe) sin disparar otro ciclo */
    this.control?.control?.setValue(val, {
      emitEvent: false,
      emitModelToViewChange: false
    });
  }

  /** Deja máximo 2 decimales, quita caracteres inválidos y no me rendondea */
  private truncate(str: string): string {
    if (!str) return '';
    
    // Elimina todos los caracteres deja números y punto
    let cleaned = str.replace(/[^0-9.]/g, '');
    
    // Asegura que solo haya un punto decimal para no redondear
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      cleaned = parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Separa la parte entera y decimal para limitar a 2 decimales
    const [int = '', dec = ''] = cleaned.split('.', 2);
    
    if (dec) {
      return `${int}.${dec.slice(0, 2)}`;
    }
    
    // Si el usuario está escribiendo el punto decimal para no redondear
    if (cleaned.endsWith('.')) {
      return cleaned;
    }
    
    return int;
  }
}
