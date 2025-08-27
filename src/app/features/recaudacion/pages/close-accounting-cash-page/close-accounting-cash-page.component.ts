import { Component } from '@angular/core';
import {
  CloseAccountCashFormComponent
} from "../../components/forms/close-account-cash-form/close-account-cash-form.component";
import {BreadcrumsComponent} from "../../../../shared/components/breadcrums/breadcrums.component";
import {BreadcrumbItem} from "../../../../shared/components/breadcrums/breadcrumbItem.model";

@Component({
  selector: 'app-close-accounting-cash-page',
  standalone: true,
  imports: [
    CloseAccountCashFormComponent,
    BreadcrumsComponent
  ],
  templateUrl: './close-accounting-cash-page.component.html',
  styleUrl: './close-accounting-cash-page.component.scss'
})
export class CloseAccountingCashPageComponent {

  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

}
