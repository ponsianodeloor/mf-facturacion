import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MoneyDirective } from '../../../../../shared/directives/money.directive';

@Component({
  selector: 'app-form-pago-tarjeta',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule, MatIconModule, CommonModule, MoneyDirective],
  templateUrl: './form-pago-tarjeta.component.html',
  styleUrls: ['./form-pago-tarjeta.component.scss']
})
export class FormPagoTarjetaComponent {
  @Input() data: any;
}
