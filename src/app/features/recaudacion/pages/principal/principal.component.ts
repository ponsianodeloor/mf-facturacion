import { Component } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import {ColumnDefinition, TableSearchPaginated} from "../../../../shared/components/tabla-search/table";
import {MatDialog} from "@angular/material/dialog";
import {ToastrService} from "ngx-toastr";
import {FormBuilder, FormControl, FormGroup} from "@angular/forms";
import {AuxCatalogByFatherMnemonic} from "../../../../shared/interfaces/aux-catalog-by-father-mnemonic";
import {of, startWith} from "rxjs";
import {catchError} from "rxjs/operators";
import {CatalogoAuxiliarService} from "../../../../shared/services/catalogo-auxiliar.service";
import {environment} from "../../../../../environments/environment";

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrls: ['./principal.component.scss']
})
export class PrincipalComponent {
  private readonly V_ESTADOS_COBRO = environment.V_ESTADOS_COBRO;

  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

  idNotaria!: number;
  dataSource!: any[];
  searchText: string = '';

  displayedColumns: ColumnDefinition[] = [
    { name: 'actions', type: 'action', actions: 'settings' },
    { name: 'id', type: 'number', header: 'Número de Solicitud' },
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


  estadosCobro: AuxCatalogByFatherMnemonic[] = [];
  estosCobroFiltrados: AuxCatalogByFatherMnemonic[] = [];
  estadoCobroSearchCtrl = new FormControl<string>('');

  constructor(
    private dialog: MatDialog,
    private toastr: ToastrService,
    private fb: FormBuilder,
    private catalogoAxiliarService: CatalogoAuxiliarService,
  ) {
    this.form = this.fb.group({
      fechaEmision: [null],
      estadoCobrado: [null],
      searchText: ['']
    });


    this.estadoCobroSearchCtrl.valueChanges
      .pipe(startWith(''))
      .subscribe(term => this.filtrarEstados(term ?? ''));

  }

  ngOnInit(): void {

    this.cargarEstadosCobro();

    const user = localStorage.getItem('userSelected');
    if (user) {
      this.idNotaria = JSON.parse(user).idNotaria;
    }

    this.tableParams = {
      page: 1,
      pageSize: 10,
      searchQuery: { idNotaria: this.idNotaria?.toString() },
      sortBy: '',
      sortDirection: '',
      filterOptions: [],
      filterTableColumns: [],
      totalElements: 0,
      pageIndex: 0,
      from: 0,
      to: 0,
    };

    this.getData();
  }

  private cargarEstadosCobro(): void {
    this.catalogoAxiliarService.getCatalogoAuxiliar(this.V_ESTADOS_COBRO)
      .pipe(
        catchError(err => {
          if (err?.status === 401) {
            this.toastr.error('Su sesión ha caducado. Inicie sesión nuevamente.');
          } else {
            this.toastr.error('No se pudieron cargar los estados de cobro.');
          }
          return of<AuxCatalogByFatherMnemonic[]>([]);
        })
      )
      .subscribe((lista) => {
        this.estadosCobro = lista ?? [];
        this.filtrarEstados(this.estadoCobroSearchCtrl.value ?? '');

      });
  }

  private filtrarEstados(term: string): void {
    const t = (term ?? '').toLowerCase().trim();
    if (!t) {
      this.estosCobroFiltrados = [...this.estadosCobro];
      return;
    }
    this.estosCobroFiltrados = this.estadosCobro.filter(e =>
      (e.nombre ?? '').toLowerCase().includes(t)
    );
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
    console.log(event)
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
