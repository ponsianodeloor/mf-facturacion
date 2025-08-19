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
import {AperturaState} from '../../../../shared/interfaces/apertura-state';
import {CedulaNotValidator} from "../../../../core/validator/cedulaNot.validator";


@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrls: ['./principal.component.scss']
})
export class PrincipalComponent implements OnInit {

  private readonly LS_CAJA_KEY = 'cajaAbierta';
  private readonly V_ESTADOS_COBRO = environment.V_ESTADOS_COBRO;


  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];
  form: FormGroup;
  estadoCobroSearchCtrl = new FormControl<string>('');
  cargando = false;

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

  caja!: number;
  notaria!: number;
  cajaSeleccionada = 0;

  pageSize = 4;
  pageIndex = 0;
  get page(): number { return this.pageIndex + 1; }
  pageSizeOptions = [4, 8, 16];
  totalRegistros = 0;
  columnasPorFila = 3;
  sortField: keyof ReporteAgendamiento | string = 'fechaEmision';
  sortDirection: 'asc' | 'desc' = 'desc';

  constructor(
    private dialog: MatDialog,
    private toastr: ToastrService,
    private fb: FormBuilder,
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private recaudacionService: RecaudacionService,
    private router: Router,
  ) {
    this.form = this.fb.group({
      identificacion: [null, CedulaNotValidator.validate],
      fechaEmision: [null],
      estadoCobrado: [null]
    });

  }

  ngOnInit(): void {

    this.estadoCobroSearchCtrl.valueChanges
      .pipe(startWith(''))
      .subscribe(term => this.filtrarEstados(term ?? ''));

    this.leerEstadoDeApertura();

    const state = history.state as { total?: string; caja?: number; notaria?: number; idOperacion?: number; };
    if (state) {
      this.total = state.total ? Number(state.total) : 0;
      this.caja = state.caja ?? 0;
      this.notaria = state.notaria ?? 0;
      this.idOperacion = state.idOperacion ?? 0;

      if (this.caja) {
        this.idCaja = this.caja;
        this.cajaSeleccionada = this.caja;
      }
      if (this.notaria) this.idNotaria = this.notaria;
      if (this.idOperacion) this.id = this.idOperacion;
    }

    this.restoreCajaAbierta();
    this.cargarEstadosCobro();
    this.datosCaja();
    this.cargarSolicitudes();
  }

  private persistCajaAbierta(): void {
    const payload = {
      idCaja: this.idCaja ?? 0,
      idOperacion: this.idOperacion ?? 0,
      idNotaria: this.idNotaria ?? 0,
      fechaCrea: this.fechaCrea ? this.fechaCrea.toISOString() : null,
    };
    localStorage.setItem(this.LS_CAJA_KEY, JSON.stringify(payload));
  }

  private restoreCajaAbierta(): boolean {
    const raw = localStorage.getItem(this.LS_CAJA_KEY);
    if (!raw) return false;

    try {
      const s = JSON.parse(raw || '{}');
      if (!s?.idOperacion) return false;

      this.idCaja = Number(s.idCaja || 0);
      this.idOperacion = Number(s.idOperacion || 0);
      this.id = this.idOperacion; // mostrar 8
      this.idNotaria = Number(s.idNotaria || this.idNotaria || 0);
      this.fechaCrea = s.fechaCrea ? new Date(s.fechaCrea) : null;
      this.cajaSeleccionada = this.idCaja;
      return true;
    } catch {
      return false;
    }
  }

  private clearCajaAbierta(): void {
    localStorage.removeItem(this.LS_CAJA_KEY);
  }

  private leerEstadoDeApertura(): void {
    const fromNav = this.router.getCurrentNavigation()?.extras?.state as AperturaState | undefined;
    const fromHistory = (history.state ?? {}) as AperturaState;
    const st: AperturaState = { ...fromHistory, ...fromNav };

    if (st?.caja != null) {
      this.idCaja = Number(st.caja);
      this.cajaSeleccionada = this.idCaja;
    }
    if (st?.notaria != null) this.idNotaria = Number(st.notaria);
    if (st?.total != null) this.total = Number(st.total);

    if (!this.idNotaria) {
      const userRaw = localStorage.getItem('userSelected');
      if (userRaw) {
        try { this.idNotaria = Number(JSON.parse(userRaw).idNotaria); }
        catch { this.toastr.error('No se pudo leer la notaría del usuario.'); }
      }
    }
  }

  private getIdPersonaFromUserSelected(): string {
    const raw = localStorage.getItem('userSelected');
    if (!raw) return '';
    try {
      const u = JSON.parse(raw);
      const idPersona = u.idPersona ?? u.personaId ?? u.id ?? u.identificacion ?? u.cedula;
      return (idPersona !== undefined && idPersona !== null) ? String(idPersona) : '';
    } catch {
      return '';
    }
  }

  datosCaja(): void {
    this.catalogoAuxiliarService.getCatalogoAuxiliar('ESTADO_CAJA').subscribe({
      next: (data: any[]) => {
        this.cajaAbierta = data.find(x => x.nemonico === 'CAJA_ABIERTA')?.id || 0;

        const idPersona = this.getIdPersonaFromUserSelected();

        this.recaudacionService
          .getCajasAperturaDetalle(this.idNotaria, this.cajaAbierta, idPersona, this.idCaja)
          .subscribe({
            next: (resp: any) => {
              const rows: any[] = Array.isArray(resp?.data) ? resp.data : [];

              if (!rows.length) {
                this.id = null;
                this.idCaja = 0 as any;
                this.idOperacion = 0 as any;
                this.fechaCrea = null;
                this.clearCajaAbierta();
                return;
              }

              const apertura = [...rows].sort((a, b) => {
                const dB = new Date(b.fechaCrea).getTime();
                const dA = new Date(a.fechaCrea).getTime();
                return dB - dA || (b.id - a.id);
              })[0];

              this.idCaja = Number(apertura.idCaja); // 790
              this.idOperacion = Number(apertura.id); // 8
              this.id = this.idOperacion;             // mostrar 8


              this.fechaCrea = apertura.fechaCrea ? new Date(apertura.fechaCrea) : null;
              this.persistCajaAbierta();
            },
            error: () => {
              this.toastr.error('No se pudo obtener el detalle de la caja abierta.');
            }
          });
      },
      error: () => {
        this.toastr.error('No se pudo obtener el catálogo de estados de caja.');
      }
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
    this.estosCobroFiltrados = !t
      ? [...this.estadosCobro]
      : this.estadosCobro.filter(e => (e.nombre ?? '').toLowerCase().includes(t));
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

        if (!this.totalRegistros) this.pageIndex = 0;
        else this.clampPageIndex();

        this.solicitudesPaginadas = this.chunk(this.listaSolicitudes, this.columnasPorFila);
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
      }
    });
  }

  private chunk<T>(arr: T[], size: number): T[][] {
    const res: T[][] = [];
    for (let i = 0; i < arr.length; i += size) res.push(arr.slice(i, i + size));
    return res;
  }


  async openPagar(solicitud: ReporteAgendamiento): Promise<void> {

    const estadoCobradoActual = await this.executeGetEstadoCobroSolicitudActo(solicitud?.id);

    const estadoCobradoItem = this.estadosCobro.find(
      (estado) => estado.id === estadoCobradoActual
    );

    if (estadoCobradoItem?.nemonico === environment.ESTADO_POR_COBRAR) {
      const dialogRef = this.dialog.open(ModalPagoSolicitudComponent, {
        width: '60%',
        height: '80%',
        disableClose: true,
        data: { dataSolicitud: solicitud, estadosCobro: this.estadosCobro, idCaja: this.idCaja, idOperacion: this.idOperacion }
      });
      dialogRef.afterClosed().subscribe(() => {
        this.cargarSolicitudes();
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
          width: '60%',
          height: '80%',
          disableClose: true,
          data: { dataSolicitud: solicitud, estadosCobro: this.estadosCobro, idCaja: this.idCaja, idOperacion: this.idOperacion }
        });
        dialogRef.afterClosed().subscribe(() => {
          this.cargarSolicitudes();
        });
      } else {
        this.toastr.info('Operación cancelada por el usuario.');
      }

    } else if (estadoCobradoItem?.nemonico === environment.ESTADO_PAGADO) {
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

  cerrarCaja() {
    //console.log('Data= ', data.data[0].id);
    // console.log('this.cajaSeleccionada= ', this.cajaSeleccionada);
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

}
