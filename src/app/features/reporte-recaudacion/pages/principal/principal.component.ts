import { Component, OnInit } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ColumnDefinition, TableSearchPaginated } from '../../../../shared/components/tabla-search/table';
import {RecaudacionService} from "../../../../shared/services/recaudacion.service";
import { response } from 'express';
import {CajaNotariaAllResponse,ValoresPagadosFiltroFechaCaja, MedioPagosAallResponse} from '../../api/valores-pagados'
import { ToastrService } from "ngx-toastr";
import * as XLSX from 'xlsx';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrls: ['./principal.component.scss']
})
export class PrincipalComponent implements OnInit{
  private readonly DEFAULT_PAGE_SIZE = 5;
  cargando = false;
  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Reporte Recaudaciones', active: true }
  ];
  
  form: FormGroup;
  pageSize: number = this.DEFAULT_PAGE_SIZE;
  pageIndex: number = 0;
  searchQuery: string = '';
  cajaSearchCtrl = this.fb.control('');
  cajasFiltrados: CajaNotariaAllResponse[] = [];
  mediosPagoFiltrados: MedioPagosAallResponse[] = [];
  mediosPagoSearchCtrl = this.fb.control('');
  idNotaria: number;
  idCajero: number;
  data: ValoresPagadosFiltroFechaCaja[] = [];
  tableParams: TableSearchPaginated = {
    page: 1,
    pageSize: this.pageSize,
    searchQuery: {},
    sortBy: '',
    sortDirection: 'desc',
    filterOptions: [],
    filterTableColumns: [],
    totalElements: 0,
    pageIndex: 0,
    from: 0,
    to: 0,
  };
  dataSource: ValoresPagadosFiltroFechaCaja[] = [];
  displayedColumns: ColumnDefinition[] = [
    { name: 'idSolicitudActos', type: 'number', header: 'Solicitud Acto' },
    { name: 'idCatalagoMedioPago', type: 'number', header: 'Medio de Pago' },
    { name: 'valorPagado', type: 'currency', header: 'Valor Pagado' },
    { name: 'fechaPago', type: 'string', header: 'Fecha de Pago' },
    { name: 'observacionPago', type: 'string', header: 'Observación' },
    { name: 'idCatalogoBanco', type: 'number', header: 'Banco' },
    { name: 'referencia', type: 'string', header: 'Referencia' },
    { name: 'nombre', type: 'string', header: 'Caja' },
  ];
  mediosPagoMap = new Map<number, string>();
  bancosMap = new Map<number, string>();

  constructor(
    private fb: FormBuilder,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService,
    private catalogoAuxiliarService: CatalogoAuxiliarService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      fechaRango: this.fb.group({
        inicio: [null],
        fin: [null],
      }),
      caja: [null],
      medioPago: [null],
    });
    this.obtenerIdNotaria();
    this.obtenerIdCajero();
    this.obtenerCajas();
    this.obtenerMediosPago();
    this.catalogoAuxiliarService.getCatalogoAuxiliar(environment.NEMONICO_MEDIOS_PAGO)
    .subscribe((mediosPago: any[]) => {
      mediosPago.forEach(m => this.mediosPagoMap.set(m.id, m.nombre));
      this.catalogoAuxiliarService.getCatalogoAuxiliar(environment.V_BANCO)
      .subscribe((bancos: any[]) => {
        bancos.forEach(m => this.bancosMap.set(m.id, m.nombre));
      });
      this.tableParams.searchQuery = {idCajero: this.idCajero?.toString() ?? ''};
      this.cargarDatos();
    });
  }

  cargarDatos() {
    const fechaInicio = this.form.get('fechaRango.inicio')?.value;
    const fechaFin = this.form.get('fechaRango.fin')?.value;
    const idCaja = this.form.get('caja')?.value;
    const idMedioPago = this.form.get('medioPago')?.value;
    const searchQuery: { [key: string]: string } = {};

    if (fechaInicio && fechaFin) {
      const fechaInicioFmt = new Date(fechaInicio).toISOString();
      const fechaFinFmt = new Date(new Date(fechaFin).setHours(23, 59, 59, 999)).toISOString();
      searchQuery['fechaInicial'] = fechaInicioFmt;
      searchQuery['fechaFinal'] = fechaFinFmt;
    }

    if (idCaja !== null && idCaja !== undefined && idCaja !== '') {
      searchQuery['idCaja'] = idCaja;
    }

    if (idMedioPago !== null && idMedioPago !== undefined && idMedioPago !== '') {
      searchQuery['idCatalagoMedioPago'] = idMedioPago;
    }

    searchQuery['idCajero'] = this.idCajero.toString();

    this.tableParams.searchQuery = searchQuery;

    this.recaudacionService.getAllValoresPagadosFiltros(this.tableParams).subscribe((response) =>{
        const { data, meta } = response;
        this.tableParams.pageSize = meta.per_page;
        this.tableParams.totalElements = meta.total;
        this.tableParams.pageIndex = meta.current_page - 1;
        this.tableParams.from = meta.from;
        this.tableParams.to = meta.to;
        this.dataSource = data.map(item => ({
        ...item,
        idCatalagoMedioPago: this.mediosPagoMap.get(Number(item.idCatalagoMedioPago)) || item.idCatalagoMedioPago,
        idCatalogoBanco: this.bancosMap.get(Number(item.idCatalogoBanco)) || item.idCatalogoBanco,
        fechaPago: item.fechaPago ? (() => { const d = new Date(item.fechaPago); d.setUTCHours(d.getUTCHours()-5); return d.toISOString().slice(0,19).replace('T',' '); })() : ''
      }));
    });
  }

  limpiarFecha(event: Event): void {
    event.stopPropagation();
    this.form.get('fechaRango.inicio')?.setValue(null);
    this.form.get('fechaRango.fin')?.setValue(null);
  }

  isButtonDisabled(): boolean {
    const { fechaRango, caja, medioPago } = this.form.value;
    return !((fechaRango?.inicio && fechaRango?.fin) || [caja, medioPago].some(v => v !== null && v !== undefined));
  }

  processData() {
    this.pageIndex = 0;
    this.pageSize = this.DEFAULT_PAGE_SIZE;
    this.searchQuery = '';
    this.cargarDatos();
  }

  obtenerCajas(): void {
    this.recaudacionService.getAllCajasNotaria(this.idNotaria).subscribe({
      next: (response) => {
        const todosOption = { id: 0};
        this.cajasFiltrados = [todosOption, ...response];
      },
    });
  }

  obtenerMediosPago(): void {
    this.catalogoAuxiliarService.getCatalogoAuxiliar(environment.NEMONICO_MEDIOS_PAGO).subscribe({
      next: (response) => {
        const todosOption = { id: 0, nemonico: '', nombre: 'TODOS', orden: 0, descripcion: 'TODOS'};
        this.mediosPagoFiltrados = [todosOption, ...response];
      },
    });
  }

  exportToExcel() {
    if (!this.dataSource || this.dataSource.length === 0) {
      this.toastr.warning('No existen Registros para exportar');
      return;
    }
    const dataToExport = this.dataSource.map(row => {
    const filteredRow: any = {};
    this.displayedColumns.forEach(col => {
        filteredRow[col.header] = row[col.name];
      });
      return filteredRow;
    });
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = { Sheets: { 'Datos': worksheet }, SheetNames: ['Datos'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

    const data: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(data);
    const now = new Date();
    const timestamp = now.toLocaleString('sv').replace(/[-:\s]/g, '').slice(0, 15);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ReporteRecaudacion_${timestamp}.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  calcularTotalPagado(): number {
  return this.dataSource
    .filter(item => item.estado === 'A')
    .reduce((acc, item) => acc + (isNaN(Number(item.valorPagado)) ? 0 : Number(item.valorPagado)), 0);
  }

  onPageChange(newTableParams: TableSearchPaginated){
    this.tableParams = {
      ...newTableParams
    }
    this.cargarDatos();
  }

  onSortChange(newTableParams: TableSearchPaginated){
    this.tableParams = {
      ...newTableParams
    }
    this.cargarDatos();
  }

  obtenerIdNotaria(): void {
    try {
      const userRaw = localStorage.getItem('userSelected');
      if (userRaw) {
        const user = JSON.parse(userRaw);
        this.idNotaria = user.idNotaria || 0;
      }
    } catch (error) {
        console.log('Error al obtener idNotaria', error);
        this.idNotaria = 0;
    }
  }

  obtenerIdCajero(): void {
    try {
      const idPersona = localStorage.getItem('idPersona');
      if (idPersona) {
        this.idCajero = Number(idPersona);
      }
    } catch (error){
      console.log('Error al obtener idCajero', error);
      this.idCajero = 0;
    }
  }
}