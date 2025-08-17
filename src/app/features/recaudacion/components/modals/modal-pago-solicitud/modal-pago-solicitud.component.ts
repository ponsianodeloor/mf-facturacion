import { Component, Inject, Input, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { CatalogoAuxiliarService } from '../../../../../shared/services/catalogo-auxiliar.service';
import { RecaudacionService } from '../../../../../shared/services/recaudacion.service';
import { FormPagoEfectivoComponent } from '../../forms/form-pago-efectivo/form-pago-efectivo.component';
import { environment } from '../../../../../../environments/environment';
import { Iva, SolicitudActoDetalle } from '../../../../../shared/interfaces/pago-solicitud.interface';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { ReporteAgendamiento } from '../../../../../shared/interfaces/reporte-agendamiento';
import { FormPagoTarjetaComponent } from "../../forms/form-pago-tarjeta/form-pago-tarjeta.component";
import { FormPagoTransferenciaComponent } from "../../forms/form-pago-transferencia/form-pago-transferencia.component";
import { ColumnDefinition, TableSearchPaginated } from '../../../../../shared/components/tabla-search/table';
import { ToastrService } from 'ngx-toastr';
import { TablaSearchComponent } from "../../../../../shared/components/tabla-search/tabla-search.component";

@Component({
  selector: 'app-modal-pago-solicitud',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatListModule,
    MatIconModule,
    MatProgressSpinnerModule,
    FormPagoEfectivoComponent,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    FormPagoTarjetaComponent,
    FormPagoTransferenciaComponent,
    TablaSearchComponent
],

  templateUrl: './modal-pago-solicitud.component.html',
  styleUrl: './modal-pago-solicitud.component.scss'
})
export class ModalPagoSolicitudComponent implements OnInit {
  catalogoItems: any[] = [];
  isLoading = false;
  selectedOption: string | null = null;
  solicitudActoDetalles: SolicitudActoDetalle[] = [];
  dataSolicitud: ReporteAgendamiento;
  ivaRate: number = 0;
  catalogoBancos: any[] = [];
  dataSource: any[] = []; // Array para almacenar los datos de los formularios
  totalAcumulado: number = 0;

  //Parametros para la tabla
  //======================================================================================
  displayedColumns: ColumnDefinition[] = [
      { name: 'tipoPago', type: 'string', header: 'Tipo' },
      { name: 'nombreBanco', type: 'string', header: 'Banco' },
      { name: 'refTransferencia', type: 'string', header: 'Referencia' },
      { name: 'valorPago', type: 'currency', header: 'Valor' },
    ];
  tableParams!: TableSearchPaginated;

/*   sorterableColumns: string[] = [
    'numeroDeposito',
  ] */
//======================================================================================

  constructor(
    public dialogRef: MatDialogRef<ModalPagoSolicitudComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private catalogoService: CatalogoAuxiliarService,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService
  ) {
    this.dataSolicitud = this.data.dataSolicitud;
  }

  ngOnInit(): void {
    this.loadCatalogo();
    this.loadIvaRate();
    this.loadCatalogoBancos();
    this.loadSolicitudActoDetalle();
    //console.log('Data received in modal dataSolicitud:', this.dataSolicitud);
    //console.log('apellidosNombres:', this.dataSolicitud?.apellidosNombres);
    this.selectedOption = 'Efectivo';
    // Limpiar datos anteriores cuando cambie el método de pago
    console.log('Limpiando datos anteriores...');
    this.dataSource = [];
    this.loadSolicitudActoDetalle();
/*     this.solicitudActoDetalles = [
      { id: 1, idSolicitudActos: 100, idActoNotarial: 10, nombreActoNotarial: 'Escritura Pública', cantidad: 2, estado: 'Pendiente', fechaCrea: new Date('2025-08-14T09:00:00Z'), valorUnitario: 50, iva: 6, subtotalSinIva: 100, total: 112 },
      { id: 2, idSolicitudActos: 101, idActoNotarial: 11, nombreActoNotarial: 'Testamento', cantidad: 1, estado: 'Pagado', fechaCrea: new Date('2025-08-14T10:00:00Z'), valorUnitario: 80, iva: 9.6, subtotalSinIva: 80, total: 89.6 },
      { id: 3, idSolicitudActos: 102, idActoNotarial: 12, nombreActoNotarial: 'Poder Especial', cantidad: 3, estado: 'Anulado', fechaCrea: new Date('2025-08-14T11:00:00Z'), valorUnitario: 30, iva: 10.8, subtotalSinIva: 90, total: 100.8 }
    ]; */


      //Parametros para la tabla
  //======================================================================================
    this.tableParams = {
      page: 1,
      pageSize: 2,
      searchQuery: {},
      sortBy: 'tipoPago',
      sortDirection: 'desc',
      filterOptions: [],
      filterTableColumns: [],
      totalElements: 0,
      pageIndex: 0,
      from: 0,
      to: 0,
    };
  //======================================================================================

  }

  loadCatalogo(): void {
    this.isLoading = true;
    const nemonico = environment.NEMONICO_MEDIOS_PAGO; // Ejemplo de nemónico

    this.catalogoService.getCatalogoAuxiliar(nemonico).subscribe({
      next: (response) => {
        this.catalogoItems = response;
        this.isLoading = false;
        //console.log('Catalogo loaded:', response);
      },
      error: (error) => {
        console.error('Error al cargar el catálogo:', error);
        this.isLoading = false;
      }
    });

  }

    loadCatalogoBancos(): void {
    this.isLoading = true;
    const nemonico = environment.V_BANCO; // Ejemplo de nemónico

    this.catalogoService.getCatalogoAuxiliar(nemonico).subscribe({
      next: (response) => {
        this.catalogoBancos = response;
        this.isLoading = false;
        console.log('Catalogo Bancos loaded:', this.catalogoBancos);
      },
      error: (error) => {
        console.error('Error al cargar el catálogo:', error);
        this.isLoading = false;
      }
    });

  }
  loadIvaRate(): void {
    this.recaudacionService.getIvaRate().subscribe({
      next: (response: Iva) => {
        this.ivaRate = response.valor || 0;
        //console.log('IVA Rate loaded:', this.ivaRate);
      },
      error: (error) => {
        console.error('Error al cargar el IVA:', error);
        this.ivaRate = 0; // Valor por defecto
      }
    });
  }

  loadSolicitudActoDetalle(): void {
    const solicitudId = this.dataSolicitud?.id || 0; // Example parameter
    const page = 1; // Default page
    const size = 10; // Default size
    const sortBy = 'id'; // Example sorting field
    const sortDirection = 'desc'; // Example sorting direction

    this.recaudacionService.getSolicitudActoDetalle(solicitudId, page, size, sortBy, sortDirection).subscribe({
      next: (response: any) => {
        //this.solicitudActoDetalles = response;
        console.log('Solicitud Acto Detalle loaded:', response.data);
        this.solicitudActoDetalles = response.data;
      },
      error: (error) => {
        console.error('Error al cargar Solicitud Acto Detalle:', error);
      }
    });
  }

  onOptionSelected(option: any): void {
    this.selectedOption = option;
    console.log('Opción seleccionada:', option);
  }

  getSubtotal(): number {
    return this.solicitudActoDetalles.reduce((sum, item) => sum + item.subtotalSinIva, 0);
  }

  getIvaTotal(): number {
    return this.solicitudActoDetalles.reduce((sum, item) => sum + item.iva, 0);
  }

  getTotal(): number {
    return this.solicitudActoDetalles.reduce((sum, item) => sum + item.total, 0);
  }

  formatDateToSpanish(dateString: string): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    const diaSemana = diasSemana[date.getDay()];
    const dia = date.getDate();
    const mes = meses[date.getMonth()];
    const ano = date.getFullYear();

    return `${diaSemana}, ${mes} ${dia}, ${ano}`;
  }

  formatTimeToSpanish(dateString: string): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    const horas = date.getHours().toString().padStart(2, '0');
    const minutos = date.getMinutes().toString().padStart(2, '0');

    return `${horas}:${minutos}`;
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    this.dialogRef.close({
      confirmed: true,
      selectedOption: this.selectedOption
    });
  }

  // Método para manejar los datos del formulario
  onFormDataSaved(formData: any): void {
    // Agregar el nuevo registro al array
    console.log('Datos del formulario guardados:', formData);
    console.log('===============================');
    this.dataSource = [...this.dataSource, formData];
    console.log('Todos los registros:', this.dataSource);
    this.calculateTotalAcumulado();
  }

  calculateTotalAcumulado(): void {
    this.totalAcumulado = this.dataSource.reduce((sum, item) => sum + (parseFloat(item.valorPago) || 0), 0);
  }



  //Parametros para la tabla
  //======================================================================================

  onSelectRow(event: any) {
    const fechaDeposito = new Date(event.row.fechaDeposito);
    const hoy = new Date();
    const unMesAtras = new Date();
    unMesAtras.setMonth(hoy.getMonth() - 1);
  }

  onPageChange(newTableParams: TableSearchPaginated){
    this.tableParams = {
      ...newTableParams
    }
  }

  onSortChange(newTableParams: TableSearchPaginated){
    this.tableParams = {
      ...newTableParams
    }
    //this.getData();
  }

//======================================================================================





}
