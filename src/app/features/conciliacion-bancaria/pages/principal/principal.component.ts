import { Component, ViewChild } from '@angular/core';
import { MatDrawer } from '@angular/material/sidenav';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrl: './principal.component.scss'
})
export class PrincipalComponent {
  @ViewChild('drawer') drawer!: MatDrawer;

  itembreadcrum: BreadcrumbItem[] = [
    { name: 'Home', active: false, url: '/home' },
    { name: 'Conciliación Bancaria', active: true }
  ];

  isDrawerOpen = true;

  toggleDrawer() {
    this.drawer.toggle();
    this.isDrawerOpen = this.drawer.opened;
  }
}
