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


@Component({
  selector: 'app-principal',
  templateUrl: './principal.component.html',
  styleUrls: ['./principal.component.scss']
})
export class PrincipalComponent implements OnInit {

  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

  // ===== Filtros =====
  form: FormGroup;
  estadoCobroSearchCtrl = new FormControl<string>('');

  // ===== Estados =====
  cargando = false;

  // ===== Datos =====
  listaSolicitudes: ReporteAgendamiento[] = [];
  solicitudesPaginadas: ReporteAgendamiento[][] = [];
  estadosCobro: AuxCatalogByFatherMnemonic[] = [];
  estosCobroFiltrados: AuxCatalogByFatherMnemonic[] = [];
  dataSolicitudVerificacion: ReporteAgendamiento;
  cajaAbierta = 0;
  detalleCajaAbierta: any = null;

  idNotaria!: number;
  idCaja!: number;
  id: number | null = null;            // mostrará el "NÚMERO DE LA CAJA"
  fechaCrea: Date | null = null;
  total = 0;
  idOperacion: number;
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

  private readonly V_ESTADOS_COBRO = environment.V_ESTADOS_COBRO;

  constructor(
    private dialog: MatDialog,
    private toastr: ToastrService,
    private fb: FormBuilder,
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private recaudacionService: RecaudacionService,
    private router: Router,
  ) {

    this.form = this.fb.group({
      identificacion: [null],
      fechaEmision: [null],
      estadoCobrado: [null]
    });

    this.estadoCobroSearchCtrl.valueChanges
      .pipe(startWith(''))
      .subscribe(term => this.filtrarEstados(term ?? ''));


    this.leerEstadoDeApertura();
  }

  ngOnInit(): void {

    const state = history.state as {
      total?: string;
      caja?: number;
      notaria?: number;
      idOperacion?: number;
    };

    if (state) {
      this.total = state.total ? Number(state.total) : 0;
      this.caja = state.caja ?? 0;
      this.notaria = state.notaria ?? 0;
      this.idOperacion = state.idOperacion ?? 0;
    }

    /*console.log('llego', {
      recibidoDesdeApertura: true,
      total: this.total,
      idCaja: this.idCaja,
      cajaSeleccionada: this.cajaSeleccionada,
      idNotaria: this.idNotaria,
      idOperacion: this.idOperacion
    });*/

    this.cargarEstadosCobro();
    this.datosCaja();
    this.cargarSolicitudes();
  }


  private leerEstadoDeApertura(): void {

    const fromNav = this.router.getCurrentNavigation()?.extras?.state as AperturaState | undefined;
    const fromHistory = (history.state ?? {}) as AperturaState;
    const st: AperturaState = { ...fromHistory, ...fromNav };

    if (st.caja != null) {
      this.idCaja = Number(st.caja);
      this.cajaSeleccionada = this.idCaja;
    }
    if (st.notaria != null) this.idNotaria = Number(st.notaria);
    if (st.total != null) this.total = Number(st.total);


    if (!this.idNotaria) {
      const userRaw = localStorage.getItem('userSelected');
      if (userRaw) {
        try { this.idNotaria = Number(JSON.parse(userRaw).idNotaria); }
        catch { this.toastr.error('No se pudo leer la notaría del usuario.'); }
      }
    }

    console.log({
      recibidoDesdeApertura: true,
      total: this.total,
      idCaja: this.idCaja,
      cajaSeleccionada: this.cajaSeleccionada,
      idNotaria: this.idNotaria,
      idOperacion: this.idOperacion
    });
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
                this.fechaCrea = null;
                return;
              }

              const apertura = [...rows].sort((a, b) => {
                const dB = new Date(b.fechaCrea).getTime();
                const dA = new Date(a.fechaCrea).getTime();
                return dB - dA || (b.id - a.id);
              })[0];

              this.id = Number(apertura.id);
              this.fechaCrea = apertura.fechaCrea
                ? new Date(apertura.fechaCrea)
                : null;

              console.log('Apertura seleccionada para mostrar:', apertura, { id: this.id, fechaCrea: this.fechaCrea });
            },
            error: (err) => {
              console.error(err);
              this.toastr.error('No se pudo obtener el detalle de la caja abierta.');
              this.id = null;
              this.fechaCrea = null;
            }
          });

      },
      error: (err) => {
        console.error(err);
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
      error: (err) => {
        console.error(err);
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
    //const idOperacion = this.idOperacion;
    const idOperacion = 1;

    const estadoCobradoActual = await this.executeGetEstadoCobroSolicitudActo(solicitud?.id);
    //console.log('Estado Cobrado Actualizado:', estadoCobradoActual);
    //console.log('Solicitud recibida Actualizada:', this.dataSolicitudVerificacion);

    const estadoCobradoItem = this.estadosCobro.find(
      (estado) => estado.id === estadoCobradoActual
    );
    //console.log('Estado Cobrado Item:', estadoCobradoItem);

    if (estadoCobradoItem?.nemonico === environment.ESTADO_POR_COBRAR) {
      const dialogRef = this.dialog.open(ModalPagoSolicitudComponent, {
        width: '60%',
        height: '80%',
        disableClose: true,
        data: { dataSolicitud: solicitud, estadosCobro: this.estadosCobro, idCaja: this.idCaja, idOperacion: idOperacion }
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
          data: { dataSolicitud: solicitud, estadosCobro: this.estadosCobro, idCaja: this.idCaja, idOperacion: idOperacion }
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
        //console.log('Voy a enviar a recaudacion:', datosCaja);

        this.router.navigate(['/facturacion/recaudacion/cerrar-caja'], {
          state: datosCaja
        });
      } 
    });


  }

}
