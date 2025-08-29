import { Component, OnInit } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { AuxCatalogByFatherMnemonic } from '../../../../shared/interfaces/aux-catalog-by-father-mnemonic';
import { startWith } from 'rxjs';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { environment } from '../../../../../environments/environment';
import { PageEvent } from '@angular/material/paginator';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { ReporteAgendamiento } from '../../../../shared/interfaces/reporte-agendamiento';
import { ModalPagoSolicitudComponent } from '../../components/modals/modal-pago-solicitud/modal-pago-solicitud.component';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AperturaState } from '../../../../shared/interfaces/apertura-state';
import { CedulaNotValidator } from "../../../../core/validator/cedulaNot.validator";
import { ParametersService } from "../../../../shared/services/parameters.service";
import { Parameters } from "../../../../shared/interfaces/parameters";

@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrls: ['./principal.component.scss']
})
export class PrincipalComponent implements OnInit {
  private readonly V_ESTADOS_COBRO = environment.V_ESTADOS_COBRO;
  private idEstadoPagado?: number;
  private prioridadEstadoId?: number;


  cargando = false;
  totalPagadas = 0;
  totalRegistros = 0;
  procesandoPago = false;

  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

  form: FormGroup;
  estadoCobroSearchCtrl = new FormControl<string>('');

  listaSolicitudes: ReporteAgendamiento[] = [];
  solicitudesPaginadas: ReporteAgendamiento[][] = [];
  estadosCobro: AuxCatalogByFatherMnemonic[] = [];
  estosCobroFiltrados: AuxCatalogByFatherMnemonic[] = [];

  cajaAbierta = 0;
  idNotaria!: number;
  idCaja!: number;
  idOperacion!: number;
  id: number | null = null;
  fechaCrea: Date | null = null;
  total = 0;
  puedeCerrarCaja = false;
  recaudacionProceso: any = null;

  caja!: number;
  cajaSeleccionada = 0;
  minFechaFactura: Date | null = null;

  pageSize = 4;
  pageIndex = 0;
  get page(): number { return this.pageIndex + 1; }
  pageSizeOptions = [4, 8, 16];
  columnasPorFila = 2;
  nombreCaja = '';

  constructor(
    private dialog: MatDialog,
    private toastr: ToastrService,
    private fb: FormBuilder,
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private recaudacionService: RecaudacionService,
    private parametersService: ParametersService,
    private router: Router,
  ) {
    this.form = this.fb.group({
      identificacion: [null, CedulaNotValidator.validate],
      fechaEmision: [null],
      estadoCobrado: [null]
    });

  }

  ngOnInit(): void {
    // this.initFiltrosEstados();
    this.datosCaja();
    this.cargarMinFechaFactura();
    this.cargarEstadosCobro(() => this.cargarSolicitudes());

  }

  private initFiltrosEstados(): void {
    this.estadoCobroSearchCtrl.valueChanges
      .pipe(startWith(''))
      .subscribe(term => this.filtrarEstados(term ?? ''));
  }


  private parseAsLocalDate(raw: string | Date | null | undefined): Date | null {
    if (!raw) return null;
    const toLocal = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (raw instanceof Date) return toLocal(raw);
    const s = String(raw).trim(), m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : toLocal(d);
  }

  private cargarMinFechaFactura(): void {
    this.parametersService.getByMaxDate().subscribe({
      next: (param: Parameters) => {
        const raw = (param?.valor ?? param?.fechaInicial ?? param?.fechaFinal ?? '').toString().trim();
        const d = this.parseAsLocalDate(raw);
        if (d) {
          d.setHours(0, 0, 0, 0);
          this.minFechaFactura = d;
        } else {
          this.toastr.warning('No se pudo interpretar la fecha mínima desde parámetros.');
        }
      },
      error: () => this.toastr.error('No se pudo obtener la fecha mínima desde parámetros.')
    });
  }



  private userSelected(): { idNotaria: number; idPersona: string } {
    try {
      const u = JSON.parse(localStorage.getItem('userSelected') || '{}');
      const idNotaria = Number(u.idNotaria) || 0;
      const idPersona =
        (u.idPersona ?? u.personaId ?? u.id ?? u.identificacion ?? u.cedula ?? '').toString();
      return { idNotaria, idPersona };
    } catch {
      return { idNotaria: 0, idPersona: '' };
    }
  }


  private toDate(val?: string | null): Date | null {
    if (!val) return null;
    const d = new Date((val || '').replace(' ', 'T'));
    return isNaN(d.getTime()) ? null : d;
  }

  private cargarRecaudacionProceso(idAperturaCierre: number): void {
    this.recaudacionService.getRecaudacionProceso(idAperturaCierre).subscribe({
      next: (resp: any) => {
        this.recaudacionProceso = resp?.data || null;
        this.total = this.recaudacionProceso?.valor_total_general ?? 0;
        this.puedeCerrarCaja = (this.recaudacionProceso?.total_registros ?? 0) > 0;
      },
      error: (err: any) => {
        this.toastr.error('No se pudo obtener la recaudación del proceso.');
        this.puedeCerrarCaja = false;
      }
    });
  }

  datosCaja(): void {
    const { idNotaria, idPersona } = this.userSelected();
    this.idNotaria = idNotaria;

    const payload = { idNotaria, idCajero: idPersona };

    this.recaudacionService.validarCajaAbierta(payload).subscribe({
      next: (resp: any) => {
        if (!resp.tieneCajaAbierta) {
          this.toastr.info(resp?.message || 'No hay caja abierta. Aperture una caja para continuar.');
          this.router.navigate(['/facturacion/recaudacion/aperturar-caja']);
          return;
        }

        const c = resp?.cajaAbierta;
        if (!c) {
          this.id = null;
          this.fechaCrea = null;
          return;
        }
        this.id = Number(c.id) || null;
        this.fechaCrea = this.toDate(c.fechaAbre);
        if (this.id) this.cargarRecaudacionProceso(this.id);


      },
      error: () => this.toastr.error('No se pudo obtener el detalle de apertura de caja.')
    });
  }



  private cargarEstadosCobro(then?: () => void): void {
    this.catalogoAuxiliarService.getCatalogoAuxiliar(this.V_ESTADOS_COBRO)
      .subscribe(lista => {
        this.estadosCobro = lista ?? [];
        this.idEstadoPagado = this.estadosCobro.find(e => e.nemonico === environment.ESTADO_PAGADO)?.id;
        this.prioridadEstadoId = this.estadosCobro.find(e =>
          e.nemonico === environment.ESTADO_POR_COBRAR
        )?.id;

        this.filtrarEstados(this.estadoCobroSearchCtrl.value ?? '');
        then?.();
      });
  }


  private filtrarEstados(term: string): void {
    const t = (term ?? '').toLowerCase().trim();
    this.estosCobroFiltrados = !t
      ? [...this.estadosCobro]
      : this.estadosCobro.filter(e => (e.nombre ?? '').toLowerCase().includes(t));
  }


  limpiarFecha(event: Event): void {
    event.stopPropagation();
    this.form.get('fechaEmision')?.setValue(null);
  }


  onPageChange(event: PageEvent) {
  this.pageIndex = event.pageIndex;
  this.pageSize = event.pageSize;
  this.aplicarPaginacion();
}


  cargarSolicitudes(): void {
    if (!this.idNotaria) {
      this.toastr.error('No se encontró la notaría del usuario.');
      return;
    }

    if (this.prioridadEstadoId == null) {
      this.toastr.error('No se encontró el ID del estado "POR COBRAR" en el catálogo.');
      return;
    }
    this.cargando = true;

    const { estadoCobrado, fechaEmision, identificacion } = this.form.value;
    const estado = estadoCobrado ? String(estadoCobrado) : undefined;
    const cedula = (identificacion ?? '').trim();

    this.recaudacionService.obtenerReporteAgendamiento(
      this.idNotaria,
      this.page,
      this.pageSize,
      String(this.prioridadEstadoId),
      estado,
      fechaEmision,
      cedula
    ).subscribe({
      next: (resp: any) => {
        const data: ReporteAgendamiento[] = (Array.isArray(resp.data) ? resp.data : resp.data?.data) ?? [];
        this.listaSolicitudes = data;
        this.totalRegistros = data.length;

        if (!data.length) this.pageIndex = 0;

        // aplicar paginado inicial
        this.aplicarPaginacion();

        this.cargando = false;
      },
      error: (err) => {
        this.cargando = false; this.totalPagadas = 0;
      }
    });
  }


  private chunk<T>(arr: T[], size: number): T[][] {
    const res: T[][] = [];
    for (let i = 0; i < arr.length; i += size) res.push(arr.slice(i, i + size));
    return res;
  }


  async openPagar(solicitud: ReporteAgendamiento): Promise<void> {
    // Evitar múltiples ejecuciones simultáneas
    if (this.procesandoPago) {
      return;
    }

    this.procesandoPago = true;

    try {
      const estadoCobradoActual = await this.executeGetEstadoCobroSolicitudActo(solicitud?.id);

      const estadoCobradoItem = this.estadosCobro.find(
        (estado) => estado.id === estadoCobradoActual
      );

      if (estadoCobradoItem?.nemonico === environment.ESTADO_POR_COBRAR) {
        const dialogRef = this.dialog.open(ModalPagoSolicitudComponent, {
          width: '80%',
          height: '85%',
          disableClose: true,
          data: { dataSolicitud: solicitud, estadosCobro: this.estadosCobro, idCajaAperturaCierre: this.id }
        });
        dialogRef.afterClosed().subscribe((res?: any) => {
          if (res?.pagoRealizado === true || res === true) {
          }
          this.cargarSolicitudes();
          this.datosCaja();
          this.procesandoPago = false; // Liberar el flag cuando se cierre el modal
        });

      } else if (estadoCobradoItem?.nemonico === environment.ESTADO_EN_PROCESO) {
        const result = await Swal.fire({
          title: '¿Está seguro?',
          text: 'La solicitud está en proceso de pago. ¿Desea continuar?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Sí, continuar',
          cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
          const dialogRef = this.dialog.open(ModalPagoSolicitudComponent, {
            width: '80%',
            height: '85%',
            disableClose: true,
            data: { dataSolicitud: solicitud, estadosCobro: this.estadosCobro, idCajaAperturaCierre: this.id }
          });
          dialogRef.afterClosed().subscribe(() => {
            this.cargarSolicitudes();
            this.procesandoPago = false; // Liberar el flag cuando se cierre el modal
          });
        } else {
          this.toastr.info('Operación cancelada.');
          this.procesandoPago = false; // Liberar el flag si se cancela
        }

      } else if (estadoCobradoItem?.nemonico === environment.ESTADO_PAGADO) {
        this.toastr.warning('Esta solicitud ya fue pagada.');
        this.procesandoPago = false; // Liberar el flag
      } else {
        this.toastr.error('Estado desconocido. No se puede abrir el modal.');
        this.procesandoPago = false; // Liberar el flag
      }
    } catch (error) {
      this.procesandoPago = false; // Liberar el flag en caso de error
      throw error;
    }
  }


  async executeGetEstadoCobroSolicitudActo(id: number): Promise<number | undefined> {
    //console.log('Consultando Solicitud Acto Actual');
    try {
      const response = await this.recaudacionService.getReporteAgendamientoSolicitudActoID(id).toPromise();
      const estadoCobrado = response.estadoCobrado;
      return estadoCobrado;
    } catch (error) {
      console.error('Error al obtener el estado cobrado del reporte:', error);
      return undefined;
    }
  }



  cerrarCaja() {
    //console.log('Data= ', data.data[0].id);
    // console.log('this.cajaSeleccionada= ', this.cajaSeleccionada);

    const registros = this.recaudacionProceso?.total_registros ?? 0;

    if (registros === 0) {
      this.toastr.warning('No se puede cerrar la caja, realice al menos una recaudación.');
      return;
    }

    Swal.fire({
      icon: 'warning',
      title: '¿Seguro que desea cerrar la caja?',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        const datosCaja = {
          total: this.total,
          caja: this.cajaSeleccionada,
          notaria: Number(this.idNotaria),
          idOperacion: Number(this.idOperacion)
        };

        this.router.navigate(['/facturacion/recaudacion/cerrar-caja'], {
          state: datosCaja
        });
      }
    });


  }

  ///-------------------------------------**********************//////////////////////
  aplicarPaginacion() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    const paginaDatos = this.listaSolicitudes.slice(startIndex, endIndex);

    // si además quieres organizarlos por filas/columnas
    this.solicitudesPaginadas = this.chunk(paginaDatos, this.columnasPorFila);
  }
  ///////------------------***********************------------------/////////////
}
