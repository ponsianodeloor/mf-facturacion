import { Component, OnInit } from '@angular/core';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ColumnDefinition } from '../../../../shared/components/tabla-search/table';
import {RecaudacionService} from "../../../../shared/services/recaudacion.service";
import { response } from 'express';
import {ValoresPagadosResponse} from '../../api/valores-pagados'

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

  displayedColumns: ColumnDefinition[] = [];
  data: ValoresPagadosResponse[] = [];

  cajasFiltrados = [
    { id: 1, nombre: 'Caja1' },
    { id: 2, nombre: 'Caja2' },
    { id: 3, nombre: 'Caja3' },
  ]

  constructor(
    private fb: FormBuilder,
    private recaudacionService: RecaudacionService,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      fechaConsulta: [null, Validators.required],
      caja: [null, Validators.required],
    });

    //this.recaudacionService.getAllValoresPagados().subscribe((response: ValoresPagadosResponse[]) => {
    //  this.data = response;
    //  this.displayedColumns = [
    //    { name: 'id', type: 'number', header: 'ID' },
    //    { name: 'idSolicitudActos', type: 'string', header: 'Solicitud Actos' },
    //    { name: 'idCatalagoMedioPago', type: 'string', header: 'Medio de Pago' },
    //    { name: 'valorPagado', type: 'currency', header: 'Valor Pagado' },
    //    { name: 'fechaPago', type: 'date', header: 'Fecha de Pago' },
    //    { name: 'observacionPago', type: 'string', header: 'Observación' },
    //    { name: 'estado', type: 'string', header: 'Estado' },
    //    { name: 'fechaCrea', type: 'date', header: 'Fecha de Creación' },
    //    { name: 'fechaModifica', type: 'date', header: 'Fecha de Modificación' },
    //    { name: 'idPersonaCrea', type: 'string', header: 'Persona Crea' },
    //    { name: 'idPersonaModifica', type: 'string', header: 'Persona Modifica' },
    //    { name: 'ipCrea', type: 'string', header: 'IP Crea' },
    //    { name: 'equipoCrea', type: 'string', header: 'Equipo Crea' },
    //    { name: 'ipModifica', type: 'string', header: 'IP Modifica' },
    //    { name: 'equipoModifica', type: 'string', header: 'Equipo Modifica' },
    //    { name: 'motivoModifica', type: 'string', header: 'Motivo Modificación' },
    //    { name: 'idArchivoFlujoAgenda', type: 'string', header: 'Archivo Flujo Agenda' },
    //    { name: 'tipoTransaccion', type: 'string', header: 'Tipo Transacción' },
    //    { name: 'idCatalogoBanco', type: 'number', header: 'Banco' },
    //    { name: 'refTransferencia', type: 'string', header: 'Referencia Transferencia' },
    //    { name: 'idCaja', type: 'number', header: 'Caja' },
    //    { name: 'idOperacion', type: 'number', header: 'Operación' }
    //  ];
    //});
  }

  cargarDatos(): void {}

  limpiarFecha(event: Event): void {
    event.stopPropagation();
    this.form.get('fechaConsulta')?.setValue(null);
  }

  isButtonDisabled(): boolean {
      return !this.form?.get('fechaConsulta')?.value || !this.form?.get('caja')?.value;
  }

  processData() {
    this.pageIndex = 0;
    this.pageSize = this.DEFAULT_PAGE_SIZE;
    this.searchQuery = '';
    this.cargarDatos();
  }
}
