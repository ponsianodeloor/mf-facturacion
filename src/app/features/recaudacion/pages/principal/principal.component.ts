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
import { FormPruebaComponent } from "../../components/forms/form-prueba/form-prueba.component";
import { ModalPagoSolicitudComponent } from '../../components/modals/modal-pago-solicitud/modal-pago-solicitud.component';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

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
  idNotaria!: number;
  searchText = '';
  form: FormGroup;
  estadoCobroSearchCtrl = new FormControl<string>('');

  // --- Estados ---
  cargando = false;

  // --- Datos ---
  listaSolicitudes: ReporteAgendamiento[] = [];
  solicitudesPaginadas: ReporteAgendamiento[][] = [];
  estadosCobro: AuxCatalogByFatherMnemonic[] = [];
  estosCobroFiltrados: AuxCatalogByFatherMnemonic[] = [];

  // --- Paginación/orden ---
  pageSize = 4;
  pageIndex = 1;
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
    private route: ActivatedRoute,
    private router: Router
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
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state as {
      total: string;
      caja: number;
      notaria: number;
    };

    if (state) {
      console.log('Total:', state.total);
      console.log('Caja:', state.caja);
      console.log('Notaria:', state.notaria);
    } else {
      console.warn('No llegaron datos');
    }


    this.cargarEstadosCobro();

    const userRaw = localStorage.getItem('userSelected');
    if (userRaw) {
      try {
        this.idNotaria = JSON.parse(userRaw).idNotaria;
      } catch {
        this.toastr.error('No se pudo leer la notaría del usuario.');
      }
    }

    this.cargarSolicitudes();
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

  onSearchTextChange(): void {
    this.pageIndex = 1;
    this.cargarSolicitudes();
  }

  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
    this.cargarSolicitudes();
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
      this.pageIndex,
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

  private esPagado(valor: string | null | undefined): boolean {
    return (valor ?? '').toUpperCase() === 'PAGADO';
  }

  async openPagar(solicitud: ReporteAgendamiento): Promise<void> {
    console.log('Estados inicial:', this.estadosCobro);
    console.log('Estado Cobrado:', solicitud.estadoCobrado);

    const estadoCobradoItem = this.estadosCobro.find(
      (estado) => estado.id === solicitud.estadoCobrado // Ensure type compatibility
    );
    console.log('Estado Cobrado Item:', estadoCobradoItem);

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

      dialogRef.afterClosed().subscribe((resultado) => {
        if (resultado === 'pagado') {
          this.toastr.success('Pago realizado con éxito.');
          this.cargarSolicitudes();
        }
      });
    } else if (estadoCobradoItem?.nemonico === environment.ESTADO_EN_PROCESO) {
      // Show warning message and prevent opening the modal

      // Mostrar confirmación con SweetAlert2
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

        dialogRef.afterClosed().subscribe((resultado) => {
          if (resultado === 'pagado') {
            this.toastr.success('Pago realizado con éxito.');
            this.cargarSolicitudes();
          }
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

}
