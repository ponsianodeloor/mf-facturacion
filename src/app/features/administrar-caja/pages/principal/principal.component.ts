import { Component, OnInit } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { ColumnDefinition, TableSearchPaginated } from '../../../../shared/components/tabla-search/table';
import { CajaDialogService } from '../../services/caja-dialog.service';
import { Caja } from '../../api/caja';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrl: './principal.component.scss'
})
export class PrincipalComponent implements OnInit {

  constructor(private cajaDialogService: CajaDialogService, private recaudacionService: RecaudacionService, private toastr: ToastrService) {}

  data: any[] = [];

  idNotaria!: number;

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
      header: 'Acciones',
      type: 'action',
      actions: 'edit',
      width: '100px'
    },
    {
      name: 'nombre',
      header: 'nombre',
      type: 'string',
    },
    {
      name: 'observacion',
      header: 'Observación',
      type: 'text'
    },
    {
      name: 'estado',
      header: 'Estado',
      type: 'string'
    },
    {
      name: 'action2',
      header: 'Eliminar Caja',
      type: 'action',
      actions: 'delete',
      width: '150px'
    }
  ];

  ngOnInit(): void {
    this.idNotaria = JSON.parse(localStorage.getItem('userSelected')).idNotaria;
    this.getData();
  }

  getData(){
    this.recaudacionService.getAllCajasNotaria(this.idNotaria).subscribe({
      next: (value) => {
        this.data = value;
      },
    });
  }

  openNewCajaDialog(): void {
    this.cajaDialogService.openCajaDialogForCreate().subscribe(
      (result: Caja | undefined) => {
        if (result) {
          this.data = [...this.data, result];
        }
      }
    );
  }

  openEditCajaDialog(caja: Caja): void {
    this.cajaDialogService.openCajaDialogForEdit(caja).subscribe(
      (result: Caja | undefined) => {
        if (result) {
          this.data = this.data.map(caja => caja.id === result.id ? result : caja);
        }
      }
    );
  }

  onSelectRow(event: any){
    switch(event.action){
      case 'edit':
        this.openEditCajaDialog(event.row);
        break;
      case 'delete':
        this.deleteCaja(event.row);
        break;
    }
  }

  deleteCaja(caja: Caja): void {
    this.recaudacionService.deleteCajaNotaria(caja.id).subscribe(
      (result: any) => {
        if (result.status === 200) {
          this.toastr.success('Caja eliminada correctamente', 'Success');
          this.getData();
        }else {
          this.toastr.error('Error al eliminar la caja', 'Error');
        }
      }
    );
  }
}
