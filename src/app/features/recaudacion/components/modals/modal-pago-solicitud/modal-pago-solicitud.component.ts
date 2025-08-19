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
import { Iva, SolicitudActoDetalle, PagoSolicitudActaRequest } from '../../../../../shared/interfaces/pago-solicitud.interface';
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
  ivaRate: number = 0;
  catalogoBancos: any[] = [];
  dataSource: any[] = []; // Array para almacenar los datos de los formularios
  totalAcomulado: number = 0;
  totalFactura: number = 0;
  dataSolicitud: ReporteAgendamiento;
  dataSolicitudSubtotal: number = 0;
  dataSolicitudIva: number = 0;
  dataSolicitudTotal: number = 0;
  dataSolicitudVerificacion: ReporteAgendamiento;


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
    this.dataSolicitudSubtotal = this.data.dataSolicitud.subtotal;
    this.dataSolicitudIva = this.data.dataSolicitud.iva;
    this.dataSolicitudTotal = this.data.dataSolicitud.total;
  }

  async ngOnInit(): Promise<void> {
    console.log('Iniciando ModalPagoSolicitudComponent', this.data);
    console.log('Iniciando ModalPagoSolicitudComponent Caja', this.data.idCaja);
    await this.loadCatalogo();
    this.loadIvaRate();
    this.loadCatalogoBancos();
    await this.getReporteAgendamientoSolicitudActa();

    this.selectedOption = 'Efectivo';
    // Limpiar datos anteriores cuando cambie el método de pago
    //console.log('Limpiando datos anteriores...');
    this.dataSource = [];
    this.loadSolicitudActoDetalle();

    const estadoCobradoItem = this.data.estadosCobro.find(
      (estado: any) => estado.nemonico === environment.ESTADO_EN_PROCESO
    );
    this.updateSolicitudActaEstadoCobrado(this.dataSolicitud?.id || 0, estadoCobradoItem?.id);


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

  async loadCatalogo(): Promise<void> {
    this.isLoading = true;
    const nemonico = environment.NEMONICO_MEDIOS_PAGO; // Ejemplo de nemónico

    try {
      const response = await this.catalogoService.getCatalogoAuxiliar(nemonico).toPromise();
      this.catalogoItems = response;
    } catch (error) {
      console.error('Error al cargar el catálogo:', error);
    } finally {
      this.isLoading = false;
    }
  }

    loadCatalogoBancos(): void {
    this.isLoading = true;
    const nemonico = environment.V_BANCO; // Ejemplo de nemónico

    this.catalogoService.getCatalogoAuxiliar(nemonico).subscribe({
      next: (response) => {
        this.catalogoBancos = response;
        this.isLoading = false;
        //console.log('Catalogo Bancos loaded:', this.catalogoBancos);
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
        //console.log('Solicitud Acto Detalle loaded:', response.data);
        this.solicitudActoDetalles = response.data;
      },
      error: (error) => {
        console.error('Error al cargar Solicitud Acto Detalle:', error);
      }
    });
  }

  onOptionSelected(option: any): void {
    this.selectedOption = option;
    //console.log('Opción seleccionada:', option);
  }

  getSubtotal(): number {
    return this.solicitudActoDetalles.reduce((sum, item) => sum + item.subtotalSinIva, 0);
  }

  getIvaTotal(): number {
    return this.solicitudActoDetalles.reduce((sum, item) => sum + item.iva, 0);
  }

  getTotal(): number {
    this.totalFactura = this.solicitudActoDetalles.reduce((sum, item) => sum + item.total, 0);
    //this.totalFactura=200;
    console.log('Total Factura:', this.totalFactura);
    return this.totalFactura;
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
    const estadoCobradoItem = this.data.estadosCobro.find(
      (estado: any) => estado.nemonico === environment.ESTADO_POR_COBRAR
    );

    this.updateSolicitudActaEstadoCobrado(this.dataSolicitud?.id || 0,estadoCobradoItem?.id);
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (this.dataSolicitudTotal === this.totalAcomulado) {
      this.saveRecaudacion();
      this.recaudacionService.generateComprobantePagoPdf(this.dataSolicitud?.id);

      this.dialogRef.close({
        confirmed: true,
        selectedOption: this.selectedOption
      });
    }
    else{
      this.toastr.error('El pago total debe ser igual a la suma de los pagos realizados.');
      return;
    }
  }

  // Método para manejar los datos del formulario
  onFormDataSaved(formData: any): void {
    // Agregar el nuevo registro al array
    //console.log('Datos del formulario guardados:', formData);
    //console.log('===============================');
    this.dataSource = [...this.dataSource, formData];
    //console.log('Todos los registros:', this.dataSource);
    this.calculateTotalAcomulado();
  }

  calculateTotalAcomulado(): void {
    this.totalAcomulado = this.dataSource.reduce((sum, item) => sum + (parseFloat(item.valorPago) || 0), 0);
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

executeUpdateEstadoCobrado(idSolicitudActos: number, estadoCobrado: number): void {
    this.recaudacionService.postUpdateSolicitudActaEstadoCobrado(idSolicitudActos, estadoCobrado).subscribe({
      next: (response) => {
        //console.log('Estado cobrado actualizado exitosamente:', response);
        this.toastr.success('Estado cobrado actualizado exitosamente.');
      },
      error: (error) => {
        console.error('Error al actualizar estado cobrado:', error);
        this.toastr.error('Error al actualizar estado cobrado.');
      }
    });
  }

  updateSolicitudActaEstadoCobrado(idSolicitudActos:number,estadoCobrado: number): void {
    //const idSolicitudActos = this.dataSolicitud?.id || 0; // Obtener el ID de la solicitud desde los datos

    if (idSolicitudActos && estadoCobrado) {
      this.executeUpdateEstadoCobrado(idSolicitudActos, estadoCobrado);
    } else {
      console.error('ID de solicitud o estado cobrado no válido:', { idSolicitudActos, estadoCobrado });
      this.toastr.error('ID de solicitud o estado cobrado no válido.');
    }
  }

  executeSaveRecaudacion(payload: PagoSolicitudActaRequest): void {
    this.recaudacionService.postSaveRecaudacion(payload).subscribe({
      next: (response) => {
        //console.log('Recaudación guardada exitosamente:', response);
        this.toastr.success('Recaudación guardada exitosamente.');
      },
      error: (error) => {
        console.error('Error al guardar recaudación:', error);
        this.toastr.error('Error al guardar recaudación.');
      }
    });
  }

  saveRecaudacion(): void {
    console.log('Guardando recaudación...', this.dataSource);
    const id = this.dataSolicitud?.id || 0; // Obtener el ID de la solicitud desde los datos
    const estadoCobradoItem = this.data.estadosCobro.find(
      (estado: any) => estado.nemonico === environment.ESTADO_PAGADO
    );
    const estadoCobrado = estadoCobradoItem?.id || 0; // Obtener el ID del estado cobrado

    const payload: PagoSolicitudActaRequest = {
      id,
      estadoCobrado,
      idCaja: this.data.idCaja || 1, // Si viene undefined se pone 1
      idOperacion: this.data.idOperacion || 1, // Si viene undefined se pone 1
      pagos: this.dataSource.map(item => ({
        valorPagado: item.valorPago,
        idCatalogoMedioPago: item.idCatalogoMedioPago,
        idCatalogoBanco: item.idCatalogoBanco,
        refTransferencia: item.refTransferencia
      }))
    };

    if (id && estadoCobrado && payload.pagos.length > 0) {
      //console.log('Recaudación a guardar:', payload);
      this.executeSaveRecaudacion(payload);
    } else {
      console.error('Datos de recaudación no válidos:', payload);
      this.toastr.error('Datos de recaudación no válidos.');
    }
  }

/*   executeGetReporteAgendamientoSolicitudActoID(id: number): void {
    this.recaudacionService.getReporteAgendamientoSolicitudActoID(id).subscribe({
      next: (response) => {
        console.log('Reporte Agendamiento obtenido:', response.data);
      },
      error: (error) => {
        console.error('Error al obtener Reporte Agendamiento:', error);
      }
    });
  } */

  executeGetReporteAgendamientoSolicitudActoID(id: number): void {
    console.log('Consultando Solicitud Acto Actual');
    this.recaudacionService.getReporteAgendamientoSolicitudActoID(id).subscribe({
      next: (response) => {
        this.dataSolicitudVerificacion = response;
        console.log('Primer registro del reporte:', this.dataSolicitudVerificacion);
      },
      error: (error) => {
        console.error('Error al obtener el primer registro del reporte:', error);
      }
    });
  }

  async getReporteAgendamientoSolicitudActa(): Promise<void> {
    const id = this.dataSolicitud?.id || 0; // Obtener el ID de la solicitud desde los datos
    await this.executeGetReporteAgendamientoSolicitudActoID(id);
  }

}
