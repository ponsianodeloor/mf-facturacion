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

  displayedColumns: ColumnDefinition[] = [];
  data: ValoresPagadosResponse[] = [];
  tableParams!: TableSearchPaginated;

  constructor(
    private fb: FormBuilder,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.tableParams = {
      page: 1,
      pageSize: 2,
      searchQuery: {},
      sortBy: 'idSolicitudActos',
      sortDirection: 'desc',
      filterOptions: [],
      filterTableColumns: [],
      totalElements: 0,
      pageIndex: 0,
      from: 0,
      to: 0,
    };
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

    this.recaudacionService.getAllValoresPagados().subscribe((response: ValoresPagadosResponse[]) => {
      this.data = response;
      this.displayedColumns = [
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
    });
    this.obtenerCajas();
  }

  cargarDatos(): void {
    this.cargando = true;

    const fecha = this.form.get('fechaConsulta')?.value;
    const idCaja = this.form.get('caja')?.value;

    const searchQuery: { [key: string]: string } = {};

    if (fecha) {
      const fechaFormateada = new Date(fecha).toISOString().slice(0, 10);
      searchQuery['fechaPago'] = fechaFormateada;
    }

    if (idCaja) {
      searchQuery['idCaja'] = idCaja;
    }

    const params = {
      page: this.pageIndex + 1,
      pageSize: this.pageSize,
      searchQuery: searchQuery,
      sortBy: '',
      sortDirection: '',
      filterOptions: [],
      filterTableColumns: [],
      totalElements: 0,
      pageIndex: 0,
      from: 0,
      to: 0
    };

    this.recaudacionService.getAllValoresPagadosFiltros(params).subscribe({
      next: (response) => {
        this.data = response.data;
        this.tableParams.page = response.current_page - 1;
        this.tableParams.pageSize = response.per_page;
        this.tableParams.totalElements = response.total;
        this.cargando = false;
      },
      error: () => {
        this.toastr.error('Error al cargar los datos.');
        this.cargando = false;
      }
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
      this.cajasFiltrados = response.data;
    });
  }

  exportToExcel() {
    if (this.data.length === 0) {
      this.toastr.warning('No existen Registros para exportar');
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(this.data);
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
  return this.data
    .filter(item => item.estado === 'A')
    .reduce((acc, item) => acc + parseFloat(item.valorPagado), 0);
}
}
