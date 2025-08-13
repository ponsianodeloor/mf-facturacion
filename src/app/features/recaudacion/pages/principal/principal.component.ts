import { Component } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import {ColumnDefinition, TableSearchPaginated} from "../../../../shared/components/tabla-search/table";
import {MatDialog} from "@angular/material/dialog";
import {ToastrService} from "ngx-toastr";
import {FormBuilder, FormControl, FormGroup} from "@angular/forms";
import {AuxCatalogByFatherMnemonic} from "../../../../shared/interfaces/aux-catalog-by-father-mnemonic";

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrls: ['./principal.component.scss']
})
export class PrincipalComponent {
  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

  idNotaria!: number;
  dataSource!: any[];
  searchText: string = '';

  displayedColumns: ColumnDefinition[] = [
    { name: 'actions', type: 'action', actions: 'edit', width: '65px' },
    { name: 'id', type: 'text', header: 'Numero de Solicitud' },
    { name: 'nombreActo', type: 'text', header: 'Solicitud' },
    { name: 'identificacion', type: 'text', header: 'Identificacion del Cliente' },
    { name: 'apellidosNombres', type: 'text', header: 'Nombres del Cliente' },
    { name: 'numeroFacturaCompleto', type: 'text', header: 'Número de la Factura' },
    { name: 'fechaEmision', type: 'date', header: 'Fecha de Emisión' },
    { name: 'personaFacturadora', type: 'text', header: 'Nombre del Facturador' },
    { name: 'valorUnitario', type: 'number', header: 'Valor Unitario' },
    { name: 'iva', type: 'number', header: 'Iva' },
    { name: 'subtotal', type: 'number', header: 'Subtotal' },
    { name: 'total', type: 'number', header: 'Total a Pagar' },
  ];

  tableParams!: TableSearchPaginated;
  sorterableColumns: string[] = [
    'id',
    'nombreActo',
    'identificacion',
    'apellidosNombres',
    'numeroFacturaCompleto',
    'fechaEmision',
    'personaFacturadora',
    'valorUnitario',
    'iva',
    'subtotal',
    'total'
  ];

  form: FormGroup;

  // Lista y buscador para estado de cobro

  estosCobroFiltrados: AuxCatalogByFatherMnemonic[] ;
  estadoCobroSearchCtrl = new FormControl<string>('');

  constructor(
    private dialog: MatDialog,
    private toastr: ToastrService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      fechaEmision: [null],
      estadoCobrado: [null],
      searchText: ['']
    });

    // Filtrado dinámico de estados de cobro
    this.estadoCobroSearchCtrl.valueChanges.subscribe(term => {
      const t = (term ?? '').toLowerCase().trim();
    });
  }

  ngOnInit(): void {
    const user = localStorage.getItem('userSelected');
    if (user) {
      this.idNotaria = JSON.parse(user).idNotaria;
    }

    this.tableParams = {
      page: 1,
      pageSize: 10,
      searchQuery: { idNotaria: this.idNotaria?.toString() },
      sortBy: 'fechaEmision',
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
    // Aquí harías la llamada a tu servicio para traer los datos
    // usando tableParams y form.value como filtros
  }

  onSearchTextChange(): void {
    this.tableParams.page = 1;
    this.tableParams.searchQuery = {
      idNotaria: this.idNotaria.toString(),
      searchText: this.form.get('searchText')?.value || ''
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
    if (event.row.estadoConciliacion === 'PENDIENTE') {
      this.openDialog(event.row);
    } else {
      this.toastr.warning('No se puede editar un depósito conciliado');
    }
  }

  onPageChange(newTableParams: TableSearchPaginated) {
    this.tableParams = { ...newTableParams };
    this.getData();
  }

  onSortChange(newTableParams: TableSearchPaginated) {
    this.tableParams = { ...newTableParams };
    this.getData();
  }

  openDialog(data?: any) {
    // Aquí abres tu modal
  }

  cargarSolicitudes() {
    this.getData();
  }

  limpiarFecha(event: Event): void {
    event.stopPropagation();
    this.form.get('fechaEmision')?.setValue(null);
  }
}
