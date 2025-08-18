import { Component } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { MatDialog } from "@angular/material/dialog";
import { ToastrService } from "ngx-toastr";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { AuxCatalogByFatherMnemonic } from "../../../../shared/interfaces/aux-catalog-by-father-mnemonic";
import { startWith } from "rxjs";
import { CatalogoAuxiliarService } from "../../../../shared/services/catalogo-auxiliar.service";
import { environment } from "../../../../../environments/environment";
import { PageEvent } from "@angular/material/paginator";
import { RecaudacionService } from "../../../../shared/services/recaudacion.service";
import { ReporteAgendamiento } from "../../../../shared/interfaces/reporte-agendamiento"
import { ModalPagoSolicitudComponent } from '../../components/modals/modal-pago-solicitud/modal-pago-solicitud.component';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';
import {response} from "express";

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

  // --- Filtros ---
  form: FormGroup;
  estadoCobroSearchCtrl = new FormControl<string>('');

  // --- Estados ---
  cargando = false;

  // --- Datos ---
  listaSolicitudes: ReporteAgendamiento[] = [];
  solicitudesPaginadas: ReporteAgendamiento[][] = [];
  estadosCobro: AuxCatalogByFatherMnemonic[] = [];
  estosCobroFiltrados: AuxCatalogByFatherMnemonic[] = [];
  dataSolicitudVerificacion: ReporteAgendamiento;
  total?: number;
  idNotaria!: number;
  idCaja!: number;
  fechaCrea!: string;

  // --- Paginación/orden ---
  pageSize = 4;
  pageIndex = 0;
  get page(): number { return this.pageIndex + 1; }
  pageSizeOptions = [4, 8, 16];
  totalRegistros = 0;
  columnasPorFila = 3;
  sortField = 'fechaEmision';
  sortDirection: 'asc' | 'desc' = 'desc';


  constructor(
    private dialog: MatDialog,
    private toastr: ToastrService,
    private fb: FormBuilder,
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private recaudacionService: RecaudacionService,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      identificacion: [null],
      fechaEmision: [null],
      estadoCobrado: [null]
    });

    this.estadoCobroSearchCtrl.valueChanges
      .pipe(startWith(''))
      .subscribe(term => this.filtrarEstados(term ?? ''));
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      console.log({
        total: ('total'),
        caja: ('caja'),
        notaria: ('notaria')
      });

      const qpTotal = params['total'];
      const qpCaja = params['caja'];
      const qpNotaria = params['notaria'];

      this.total = qpTotal != null ? Number(qpTotal) : undefined;
      if (qpCaja != null)    this.idCaja = Number(qpCaja);
      if (qpNotaria != null) this.idNotaria = Number(qpNotaria);

      if (!this.idNotaria) {
        const userRaw = localStorage.getItem('userSelected');
        if (userRaw) {
          try { this.idNotaria = Number(JSON.parse(userRaw).idNotaria); }
          catch { this.toastr.error('No se pudo leer la notaría del usuario.'); }
        }
      }

      this.cargarEstadosCobro();
      this.datosCaja();
      this.cargarSolicitudes();
    });
  }

  private datosCaja(): void {
    if (!this.idNotaria) return;

    this.recaudacionService.getCajasIdNotaria(this.idNotaria).subscribe({
      next: (res) => {
        const lista = res?.data ?? [];

        const caja = (this.idCaja)
          ? lista.find((c: any) => Number(c?.idCaja) === Number(this.idCaja))
          : lista[0];

        if (!caja) {
          this.toastr.warning('No se encontró la caja para la notaría seleccionada.');
          return;
        }

        this.idCaja = Number(caja.idCaja);
        this.fechaCrea = caja.fechaCrea;
      },
      error: () => this.toastr.error('No se pudieron cargar los datos de la caja.')
    });

  }

  private cargarEstadosCobro(): void {
    this.catalogoAuxiliarService.getCatalogoAuxiliar(this.V_ESTADOS_COBRO)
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

  limpiarFecha(event: Event): void {
    event.stopPropagation();
    this.form.get('fechaEmision')?.setValue(null);
  }


  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
    this.cargarSolicitudes();
  }


  private clampPageIndex(): void {
    const maxIndex = Math.max(Math.ceil(this.totalRegistros / this.pageSize) - 1, 0);
    if (this.pageIndex > maxIndex) this.pageIndex = 0;
  }

  cargarSolicitudes(): void {
    if (!this.idNotaria) {
      this.toastr.error('No se encontró la notaría del usuario.');
      return;
    }

    this.cargando = true;

    const estadoCobrado = this.form.get('estadoCobrado')?.value
      ? String(this.form.get('estadoCobrado')?.value)
      : undefined;

    const fechaEmision: Date | undefined = this.form.get('fechaEmision')?.value || undefined;
    const identificacion = (this.form.get('identificacion')?.value || '').trim() || undefined;

    this.recaudacionService.obtenerReporteAgendamiento(
      this.idNotaria,
      this.page,
      this.pageSize,
      this.sortField,
      this.sortDirection,
      estadoCobrado,
      fechaEmision,
      identificacion
    ).subscribe({
      next: (resp: any) => {
        const data: any[] = Array.isArray(resp) ? resp : (resp?.data ?? []);
        this.listaSolicitudes = data as ReporteAgendamiento[];

        this.totalRegistros = Array.isArray(resp)
          ? this.listaSolicitudes.length
          : (resp?.meta?.total ?? this.listaSolicitudes.length);

        if (!this.totalRegistros) {
          this.pageIndex = 0;
        } else {
          this.clampPageIndex();
        }

        this.solicitudesPaginadas = this.chunk(this.listaSolicitudes, this.columnasPorFila);
        this.cargando = false;
      },
      error: (err) => {
        console.error(err);
        this.cargando = false;
      }
    });
  }


  private chunk<T>(arr: T[], size: number): T[][] {
    const res: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      res.push(arr.slice(i, i + size));
    }
    return res;
  }

  async openPagar(solicitud: ReporteAgendamiento): Promise<void> {

        const dialogRef = this.dialog.open(ModalPagoSolicitudComponent, {
          width: '60%',
          height: '80%',
          disableClose: true,
          data: {
            dataSolicitud: solicitud,
            estadosCobro: this.estadosCobro
          }
        });
      dialogRef.afterClosed().subscribe(() => {
        this.cargarSolicitudes();
      });


    const estadoCobradoActual = await this.executeGetEstadoCobroSolicitudActo(solicitud?.id);
    //console.log('Estado Cobrado Actualizado:', estadoCobradoActual);
    //console.log('Solicitud recibida Actualizada:', this.dataSolicitudVerificacion);

    const estadoCobradoItem = this.estadosCobro.find(
      (estado) => estado.id === estadoCobradoActual
    );
    //console.log('Estado Cobrado Item:', estadoCobradoItem);

    if (estadoCobradoItem?.nemonico === environment.ESTADO_POR_COBRAR) {
      // Open the modal
      const dialogRef = this.dialog.open(ModalPagoSolicitudComponent, {
        width: '60%',
        height: '80%',
        disableClose: true,
        data: {
          dataSolicitud: solicitud,
          estadosCobro: this.estadosCobro
        }
      });
      dialogRef.afterClosed().subscribe(() => {
        this.cargarSolicitudes();
      });
    } else if (estadoCobradoItem?.nemonico === environment.ESTADO_EN_PROCESO) {
      const result = await Swal.fire({
        title: '¿Está seguro?',
        text: `La solicitud está en proceso de pago. ¿Desea continuar?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, continuar',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        const dialogRef = this.dialog.open(ModalPagoSolicitudComponent, {
          width: '60%',
          height: '80%',
          disableClose: true,
          data: {
            dataSolicitud: solicitud,
            estadosCobro: this.estadosCobro
          }
        });
      dialogRef.afterClosed().subscribe(() => {
        this.cargarSolicitudes();
      });
      } else {
        this.toastr.info('Operación cancelada por el usuario.');
      }
    } else if (estadoCobradoItem?.nemonico === environment.ESTADO_PAGADO) {
      // Show warning message and ask for confirmation
      this.toastr.warning('Esta solicitud ya fue pagada.');
    } else {
      this.toastr.error('Estado desconocido. No se puede abrir el modal.');
    }
}


  async executeGetEstadoCobroSolicitudActo(id: number): Promise<number | undefined> {
    console.log('Consultando Solicitud Acto Actual');
    try {
        const response = await this.recaudacionService.getReporteAgendamientoSolicitudActoID(id).toPromise();
        const estadoCobrado = response.estadoCobrado;
        return estadoCobrado;
    } catch (error) {
        console.error('Error al obtener el estado cobrado del reporte:', error);
        return undefined;
    }
  }


}
