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
import { Iva, SolicitudActoDetalle, VsReporteAgendamientoRecaudacion } from '../../../../../shared/interfaces/pago-solicitud.interface';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { FormPagoTarjetaComponent } from "../../forms/form-pago-tarjeta/form-pago-tarjeta.component";
import { FormPagoTransferenciaComponent } from "../../forms/form-pago-transferencia/form-pago-transferencia.component";
import { ReporteAgendamiento } from '../../../../../shared/interfaces/reporte-agendamiento';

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
    FormPagoTransferenciaComponent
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




  constructor(
    public dialogRef: MatDialogRef<ModalPagoSolicitudComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { dataSolicitud: ReporteAgendamiento },
    private catalogoService: CatalogoAuxiliarService,
    private recaudacionService: RecaudacionService
  ) {
    this.dataSolicitud = this.data.dataSolicitud;
  }

  ngOnInit(): void {
    this.loadCatalogo();
    this.loadIvaRate();
    console.log('Data received in modal dataSolicitud:', this.dataSolicitud);
    console.log('apellidosNombres:', this.dataSolicitud?.apellidosNombres);
    this.selectedOption = 'Efectivo';

    this.solicitudActoDetalles = [
      { id: 1, idSolicitudActos: 100, idActoNotarial: 10, nombreActoNotarial: 'Escritura Pública', cantidad: 2, estado: 'Pendiente', fechaCrea: new Date('2025-08-14T09:00:00Z'), valorUnitario: 50, iva: 6, subtotalSinIva: 100, total: 112 },
      { id: 2, idSolicitudActos: 101, idActoNotarial: 11, nombreActoNotarial: 'Testamento', cantidad: 1, estado: 'Pagado', fechaCrea: new Date('2025-08-14T10:00:00Z'), valorUnitario: 80, iva: 9.6, subtotalSinIva: 80, total: 89.6 },
      { id: 3, idSolicitudActos: 102, idActoNotarial: 12, nombreActoNotarial: 'Poder Especial', cantidad: 3, estado: 'Anulado', fechaCrea: new Date('2025-08-14T11:00:00Z'), valorUnitario: 30, iva: 10.8, subtotalSinIva: 90, total: 100.8 }
    ];

  }

  loadCatalogo(): void {
    this.isLoading = true;
    // Aquí debes especificar el nemónico que necesitas
    const nemonico = environment.NEMONICO_MEDIOS_PAGO; // Ejemplo de nemónico

    this.catalogoService.getCatalogoAuxiliar(nemonico).subscribe({
      next: (response) => {
        this.catalogoItems = response;
        this.isLoading = false;
        console.log('Catalogo loaded:', response);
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
        console.log('IVA Rate loaded:', this.ivaRate);
      },
      error: (error) => {
        console.error('Error al cargar el IVA:', error);
        this.ivaRate = 0; // Valor por defecto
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
}
