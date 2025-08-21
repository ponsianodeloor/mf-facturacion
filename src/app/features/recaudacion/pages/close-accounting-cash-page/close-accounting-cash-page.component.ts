import { Component } from '@angular/core';
import {
  CloseAccountCashFormComponent
} from "../../components/forms/close-account-cash-form/close-account-cash-form.component";

@Component({
  selector: 'app-close-accounting-cash-page',
  standalone: true,
  imports: [
    CloseAccountCashFormComponent
  ],
  templateUrl: './close-accounting-cash-page.component.html',
  styleUrl: './close-accounting-cash-page.component.scss'
})
export class CloseAccountingCashPageComponent {

}
