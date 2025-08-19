import { Component } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { ColumnDefinition, TableSearchPaginated } from '../../../../shared/components/tabla-search/table';
import { CajaDialogService } from '../../services/caja-dialog.service';
import { Caja } from '../../api/caja';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrl: './principal.component.scss'
})
export class PrincipalComponent {

  constructor(private cajaDialogService: CajaDialogService) {}

  data: any[] = [];

  breadcrumbItems: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Administrar Caja', active: true },
  ];

  tableParams: TableSearchPaginated = {
    page: 1,
    pageSize: 2,
    searchQuery: {},
    sortBy: 'id',
    sortDirection: 'desc',
    filterOptions: [],
    filterTableColumns: [],
    totalElements: 0,
    pageIndex: 0,
    from: 0,
    to: 0,
  };

  displayedColumns: ColumnDefinition[] = [
    {
      name: 'action',
      header: 'Editar',
      type: 'action',
      actions: 'edit',
      width: '70px'
    },
    {
      name: 'idCaja',
      header: 'Nombre',
      type: 'string',
    },
    {
      name: 'observacion',
      header: 'Observaciones',
      type: 'text'
    },
    {
      name: 'estadoCaja',
      header: 'Estado',
      type: 'string'
    }
  ];

  openNewCajaDialog(): void {
    this.cajaDialogService.openCajaDialogForCreate().subscribe(
      (result: Caja | undefined) => {
        if (result) {
          console.log('Nueva caja creada:', result);
          this.data = [...this.data, result];
        }
      }
    );
  }

  openEditCajaDialog(caja: Caja): void {
    this.cajaDialogService.openCajaDialogForEdit(caja).subscribe(
      (result: Caja | undefined) => {
        if (result) {
          console.log('Caja actualizada:', result);
          this.data = this.data.map(caja => caja.id === result.id ? result : caja);
        }
      }
    );
  }

  onSelectRow(event: any){
    if(event.action === 'edit'){
      this.openEditCajaDialog(event.data);
    }
  }
}
