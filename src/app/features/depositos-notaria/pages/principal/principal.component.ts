import { Component, OnInit } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { ColumnDefinition, TableSearchPaginated } from '../../../../shared/components/tabla-search/table';
import { FormDepositoComponent } from '../../components/form-deposito/form-deposito.component';
import { MatDialog } from '@angular/material/dialog';
import { DepositosNotariaService } from '../../../../shared/services/depositos-notaria.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrl: './principal.component.scss',
})
export class PrincipalComponent implements OnInit {
  idNotaria!: number;
  dataSource!: any[];
  searchText: string = '';
  itembreadcrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Depósitos Notaría', active: true },
  ];
  displayedColumns: ColumnDefinition[] = [
    { name: 'actions', type: 'action', actions: 'edit', width: '65px' },
    { name: 'numeroDeposito', type: 'text', header: 'Numero de Referencia' },
    { name: 'fechaDeposito', type: 'date', header: 'Fecha Depósito' },
    { name: 'monto', type: 'number', header: 'Monto' },
    { name: 'tipo_deposito', type: 'text', header: 'Tipo Depósito' },
    { name: 'observaciones', type: 'text', header: 'Observaciones' },
    { name: 'estadoConciliacion', type: 'text', header: 'Estado de Conciliacion' },
    { name: 'fechaRegistro', type: 'date', header: 'Fecha Registro' },
  ];
  tableParams!: TableSearchPaginated;
  sorterableColumns: string[] = [
    'numeroDeposito',
    'fechaDeposito',
    'monto',
    'tipo_deposito',
    'estadoConciliacion',
    'fechaRegistro'
  ]

  constructor(
    private dialog: MatDialog,
    private depositoService: DepositosNotariaService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.idNotaria = JSON.parse(localStorage.getItem('userSelected')).idNotaria;
    this.tableParams = {
      page: 1,
      pageSize: 10,
      searchQuery: { idNotaria: this.idNotaria.toString() },
      sortBy: 'fechaRegistro',
      sortDirection: 'desc',
      filterOptions: [],
      filterTableColumns: [],
      totalElements: 0,
      pageIndex: 0,
      from: 0,
      to: 0,
    };
    this.getData();
  }

  getData() {
    this.depositoService
      .obtenerDepositosTelematicos(this.tableParams, this.searchText)
      .subscribe((data) => {
        this.tableParams.pageSize = data.per_page;
        this.tableParams.totalElements = data.total;
        this.tableParams.pageIndex = data.current_page - 1;
        this.tableParams.from = data.from;
        this.tableParams.to = data.to;
        this.dataSource = data.data;
      });
  }

  onSearchTextChange(): void {
    this.tableParams.page = 1;
    this.tableParams.searchQuery = {
      idNotaria: this.idNotaria.toString(),
    };
    this.getData();
  }

  onSelectRow(event: any) {
    const fechaDeposito = new Date(event.row.fechaDeposito);
    const hoy = new Date();
    const unMesAtras = new Date();
    unMesAtras.setMonth(hoy.getMonth() - 1);

    if (fechaDeposito <= unMesAtras) {
      this.toastr.warning('No se pueden editar depósitos con más de un mes de antigüedad');
      return;
    }
    if(event.row.estadoConciliacion === 'PENDIENTE'){
      this.openDialog(event.row)
    }else{
      this.toastr.warning('No se puede editar un depósito conciliado');
    }
  }

  onPageChange(newTableParams: TableSearchPaginated){
    this.tableParams = {
      ...newTableParams
    }
    this.getData();
  }

  onSortChange(newTableParams: TableSearchPaginated){
    this.tableParams = {
      ...newTableParams
    }
    this.getData();
  }

  openDialog(data?: any) {
    let dialogRef = this.dialog.open(FormDepositoComponent, {
      data: data,
      disableClose: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === 'recargar') {
        this.getData();
      }
    });
  }
}
