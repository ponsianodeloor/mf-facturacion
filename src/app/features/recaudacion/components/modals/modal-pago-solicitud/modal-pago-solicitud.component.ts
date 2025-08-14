import { Component, Inject, Input, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { CatalogoAuxiliarService } from '../../../../../shared/services/catalogo-auxiliar.service';
import { FormPagoEfectivoComponent } from '../../forms/form-pago-efectivo/form-pago-efectivo.component';
import { environment } from '../../../../../../environments/environment';
import { SolicitudActoDetalle, VsReporteAgendamientoRecaudacion } from '../../../interfaces/pago-solicitud.interface';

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
    FormPagoEfectivoComponent
  ],
  templateUrl: './modal-pago-solicitud.component.html',
  styleUrl: './modal-pago-solicitud.component.scss'
})
export class ModalPagoSolicitudComponent implements OnInit {
  catalogoItems: any[] = [];
  isLoading = false;
  selectedOption: string | null = null;
  solicitudActoDetalles: SolicitudActoDetalle[] = [];



  constructor(
    public dialogRef: MatDialogRef<ModalPagoSolicitudComponent>,
    @Inject(MAT_DIALOG_DATA) public data: VsReporteAgendamientoRecaudacion,
    private catalogoService: CatalogoAuxiliarService
  ) {}

  ngOnInit(): void {
    this.loadCatalogo();
    console.log('Data received in modal:', this.data);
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
      },
      error: (error) => {
        console.error('Error al cargar el catálogo:', error);
        this.isLoading = false;
      }
    });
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
