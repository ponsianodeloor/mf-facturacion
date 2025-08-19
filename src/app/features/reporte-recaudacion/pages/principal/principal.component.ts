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
import {ValoresPagadosResponse, CajaNotariaDataResponse} from '../../api/valores-pagados'
import { ToastrService } from "ngx-toastr";
import * as XLSX from 'xlsx';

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
  cajasFiltrados: CajaNotariaDataResponse[] = [];
  idNotaria: string;
  data: ValoresPagadosResponse[] = [];
  tableParams: TableSearchPaginated = {
    page: 1,
    pageSize: 10,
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
  searchText: string = '';
  dataSource: ValoresPagadosResponse[] = [];
  displayedColumns: ColumnDefinition[] = [
        { name: 'id', type: 'number', header: 'ID' },
        { name: 'idSolicitudActos', type: 'string', header: 'Solicitud Actos' },
        { name: 'idCatalagoMedioPago', type: 'string', header: 'Medio de Pago' },
        { name: 'valorPagado', type: 'currency', header: 'Valor Pagado' },
        { name: 'fechaPago', type: 'date', header: 'Fecha de Pago' },
        { name: 'observacionPago', type: 'string', header: 'Observación' },
        { name: 'estado', type: 'string', header: 'Estado' },
        { name: 'fechaCrea', type: 'date', header: 'Fecha de Creación' },
        { name: 'fechaModifica', type: 'date', header: 'Fecha de Modificación' },
        { name: 'idPersonaCrea', type: 'string', header: 'Persona Crea' },
        { name: 'idPersonaModifica', type: 'string', header: 'Persona Modifica' },
        { name: 'ipCrea', type: 'string', header: 'IP Crea' },
        { name: 'equipoCrea', type: 'string', header: 'Equipo Crea' },
        { name: 'ipModifica', type: 'string', header: 'IP Modifica' },
        { name: 'equipoModifica', type: 'string', header: 'Equipo Modifica' },
        { name: 'motivoModifica', type: 'string', header: 'Motivo Modificación' },
        { name: 'idArchivoFlujoAgenda', type: 'string', header: 'Archivo Flujo Agenda' },
        { name: 'tipoTransaccion', type: 'string', header: 'Tipo Transacción' },
        { name: 'idCatalogoBanco', type: 'number', header: 'Banco' },
        { name: 'refTransferencia', type: 'string', header: 'Referencia Transferencia' },
        { name: 'idCaja', type: 'number', header: 'Caja' },
        { name: 'idOperacion', type: 'number', header: 'Operación' }
      ];

  constructor(
    private fb: FormBuilder,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {

    const userRaw = localStorage.getItem('userSelected');
    if (userRaw) {
      try {
        this.idNotaria = JSON.parse(userRaw).idNotaria;
      } catch {
        this.toastr.error('No se pudo leer la notaría del usuario.');
      }
    }

    this.form = this.fb.group({
      fechaConsulta: [null, Validators.required],
      caja: [null, Validators.required],
    });
    this.obtenerCajas();
  }

  cargarDatos() {
    const fecha = this.form.get('fechaConsulta')?.value;
    const idCaja = this.form.get('caja')?.value;

    const searchQuery: { [key: string]: string } = {};

    if (fecha) {
      const fechaFormateada = new Date(fecha).toISOString().slice(0, 10);
      searchQuery['fechaPago'] = fechaFormateada;
    }

    if (idCaja !== null && idCaja !== undefined && idCaja !== '') {
      searchQuery['idCaja'] = idCaja;
    }

    this.tableParams.searchQuery = searchQuery;

    this.recaudacionService.getAllValoresPagadosFiltros(this.tableParams, this.searchText).subscribe((response) =>{
        const { data, meta } = response;
        this.tableParams.pageSize = meta.per_page;
        this.tableParams.totalElements = meta.total;
        this.tableParams.pageIndex = meta.current_page - 1;
        this.tableParams.from = meta.from;
        this.tableParams.to = meta.to;
        this.dataSource = data;
    });
  }

  limpiarFecha(event: Event): void {
    event.stopPropagation();
    this.form.get('fechaConsulta')?.setValue(null);
  }

  isButtonDisabled(): boolean {
      return !this.form?.get('fechaConsulta')?.value && !this.form?.get('caja')?.value;
  }

  processData() {
    this.pageIndex = 0;
    this.pageSize = this.DEFAULT_PAGE_SIZE;
    this.searchQuery = '';
    this.cargarDatos();
  }

  obtenerCajas(): void {
    const idNotaria = this.idNotaria;
    this.recaudacionService.getCajasReporte(idNotaria).subscribe(response => {
      const todosOption = { idCaja: 0};
      this.cajasFiltrados = [todosOption, ...response.data];
    });
  }

  exportToExcel() {
    if (!this.dataSource || this.dataSource.length === 0) {
      this.toastr.warning('No existen Registros para exportar');
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(this.dataSource);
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
    .reduce((acc, item) => acc + parseFloat(item.valorPagado), 0);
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
}
